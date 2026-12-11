/**
 * Synchronisation de l'état de l'app avec Firestore.
 *
 * Principe :
 * - L'état par défaut (données de démo + base d'aliments) sert de référence ("baseline").
 * - Firestore ne stocke que ce qui diffère de cette référence : éléments ajoutés,
 *   modifiés, ou supprimés (marqueur `deleted`). La base de ~10 000 aliments n'est
 *   donc écrite que pour les aliments réellement modifiés.
 * - Chaque liste de l'état (users, foods, tracking...) est une sous-collection de
 *   `natifbody/state`, avec un document par élément.
 * - Les modifications des autres appareils arrivent en temps réel (onSnapshot).
 * - `currentUser` reste propre à chaque appareil (localStorage), il n'est pas partagé.
 *
 * Si les variables VITE_FIREBASE_* sont absentes, rien de tout cela ne s'active
 * et l'app fonctionne comme avant, en local.
 */
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, connectAuthEmulator } from 'firebase/auth';
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  getDoc,
  onSnapshot,
  writeBatch,
  connectFirestoreEmulator,
  type Firestore,
  type DocumentReference,
} from 'firebase/firestore';

const env = import.meta.env;

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseEnabled = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

const ROOT_COLLECTION = 'natifbody';
const ROOT_DOC = 'state';
const BATCH_LIMIT = 400;
const PUSH_DEBOUNCE_MS = 800;

export type SyncStatus = 'disabled' | 'connecting' | 'synced' | 'saving' | 'error';

type AnyState = Record<string, any>;
type ItemMap = Map<string, string>; // clé de l'élément -> JSON de l'élément

interface StoredItem {
  json?: string;
  deleted?: boolean;
  t: number;
}

export interface SyncOptions<S extends AnyState> {
  /** Clés de l'état qui sont des listes à synchroniser. */
  arrayKeys: (keyof S & string)[];
  /** Clés de l'état qui sont des objets simples, stockés dans le document racine. */
  objectKeys: (keyof S & string)[];
  baseline: S;
  getState: () => S;
  /** Applique une mise à jour venue de Firestore. */
  applyRemote: (updater: (prev: S) => S) => void;
  onStatus?: (status: SyncStatus, error?: unknown) => void;
}

export interface SyncHandle {
  /** À appeler à chaque changement d'état local. */
  notifyLocalChange: () => void;
  stop: () => void;
}

/** Clé stable d'un élément de liste. */
function itemKey(item: any, index: number): string {
  if (item && item.id != null) return String(item.id);
  if (item && item.clientId != null && item.date != null) return `${item.clientId}__${item.date}`;
  return `idx_${index}`;
}

/** Un ID de document Firestore ne peut pas contenir de "/" ni être "." / "..". */
function docIdFor(key: string): string {
  const safe = key.replace(/\//g, '∕');
  return safe === '.' || safe === '..' ? `_${safe}` : safe;
}

/** JSON stable (supprime les `undefined`, refusés par Firestore). */
function toJson(value: unknown): string {
  return JSON.stringify(value ?? null);
}

function toMap(list: any[] | undefined): ItemMap {
  const m: ItemMap = new Map();
  (list || []).forEach((item, i) => m.set(itemKey(item, i), toJson(item)));
  return m;
}

/** Reconstruit une liste : référence + documents Firestore. */
function rebuildList(baselineList: any[], docs: Map<string, StoredItem>): any[] {
  const result: any[] = [];
  const seen = new Set<string>();
  baselineList.forEach((item, i) => {
    const k = itemKey(item, i);
    seen.add(k);
    const stored = docs.get(k);
    if (!stored) result.push(item);
    else if (!stored.deleted && stored.json != null) result.push(JSON.parse(stored.json));
  });
  const extras = [...docs.entries()]
    .filter(([k, d]) => !seen.has(k) && !d.deleted && d.json != null)
    .sort((a, b) => a[1].t - b[1].t);
  for (const [, d] of extras) result.push(JSON.parse(d.json!));
  return result;
}

/**
 * Fusionne la version distante avec les modifications locales pas encore envoyées.
 * Un élément est "modifié localement" s'il diffère de la dernière version connue côté serveur.
 */
function mergeWithLocalEdits(localList: any[], known: ItemMap, remoteList: any[]): any[] {
  const local = new Map<string, any>();
  localList.forEach((item, i) => local.set(itemKey(item, i), item));

  const result: any[] = [];
  const remoteKeys = new Set<string>();
  remoteList.forEach((item, i) => {
    const k = itemKey(item, i);
    remoteKeys.add(k);
    const localItem = local.get(k);
    const wasKnown = known.has(k);
    if (wasKnown && !local.has(k)) return; // supprimé localement, pas encore envoyé
    if (localItem !== undefined && wasKnown && toJson(localItem) !== known.get(k)) {
      result.push(localItem); // modifié localement, pas encore envoyé
    } else {
      result.push(item);
    }
  });
  // Ajouts locaux pas encore envoyés
  for (const [k, item] of local) {
    if (!remoteKeys.has(k) && !known.has(k)) result.push(item);
  }
  return result;
}

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

function getDb(): Firestore {
  if (!db) {
    app = initializeApp(firebaseConfig);
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
    // Tests en local : VITE_FIREBASE_EMULATOR=true (lancer `npm run emulators`).
    if (env.VITE_FIREBASE_EMULATOR === 'true') {
      connectFirestoreEmulator(db, '127.0.0.1', 8080);
      connectAuthEmulator(getAuth(app), 'http://127.0.0.1:9099', { disableWarnings: true });
    }
  }
  return db;
}

export function startFirebaseSync<S extends AnyState>(opts: SyncOptions<S>): SyncHandle {
  const { arrayKeys, objectKeys, baseline, getState, applyRemote } = opts;
  const setStatus = (s: SyncStatus, e?: unknown) => opts.onStatus?.(s, e);

  if (!isFirebaseEnabled) {
    setStatus('disabled');
    return { notifyLocalChange: () => {}, stop: () => {} };
  }

  let stopped = false;
  let ready = false;
  let pushTimer: ReturnType<typeof setTimeout> | null = null;
  let pushing: Promise<void> = Promise.resolve();
  const unsubs: (() => void)[] = [];

  const baselineMaps: Record<string, ItemMap> = {};
  for (const k of arrayKeys) baselineMaps[k] = toMap(baseline[k]);
  // Dernière version connue côté serveur, par liste.
  const known: Record<string, ItemMap> = {};
  for (const k of arrayKeys) known[k] = new Map(baselineMaps[k]);
  const knownObjects: Record<string, string> = {};
  for (const k of objectKeys) knownObjects[k] = toJson(baseline[k]);

  const database = getDb();
  const rootRef = doc(database, ROOT_COLLECTION, ROOT_DOC);
  const itemRef = (key: string, id: string) => doc(collection(rootRef, key), docIdFor(id));

  /** Envoie à Firestore les différences entre l'état local et la dernière version connue. */
  async function push(): Promise<void> {
    const state = getState();
    const ops: { ref: DocumentReference; data: any | null }[] = [];
    const now = Date.now();

    for (const key of arrayKeys) {
      const current = toMap(state[key]);
      const prevKnown = known[key];
      const base = baselineMaps[key];
      for (const [id, json] of current) {
        if (prevKnown.get(id) === json) continue;
        // Revenu à la valeur par défaut : plus besoin de le stocker.
        ops.push({ ref: itemRef(key, id), data: base.get(id) === json ? null : { json, t: now } });
      }
      for (const id of prevKnown.keys()) {
        if (current.has(id)) continue;
        ops.push({ ref: itemRef(key, id), data: base.has(id) ? { deleted: true, t: now } : null });
      }
      known[key] = current;
    }

    const rootUpdate: Record<string, string> = {};
    for (const key of objectKeys) {
      const json = toJson(state[key]);
      if (knownObjects[key] !== json) {
        rootUpdate[`obj_${key}`] = json;
        knownObjects[key] = json;
      }
    }

    if (ops.length === 0 && Object.keys(rootUpdate).length === 0) return;
    setStatus('saving');

    for (let i = 0; i < ops.length; i += BATCH_LIMIT) {
      const batch = writeBatch(database);
      for (const op of ops.slice(i, i + BATCH_LIMIT)) {
        if (op.data === null) batch.delete(op.ref);
        else batch.set(op.ref, op.data);
      }
      await batch.commit();
    }
    if (Object.keys(rootUpdate).length > 0) {
      const batch = writeBatch(database);
      batch.set(rootRef, { ...rootUpdate, updatedAt: now }, { merge: true });
      await batch.commit();
    }
    setStatus('synced');
  }

  function schedulePush() {
    if (!ready || stopped) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushing = pushing.then(push).catch(e => {
        console.error('[firebase] échec de la sauvegarde', e);
        setStatus('error', e);
      });
    }, PUSH_DEBOUNCE_MS);
  }

  async function init() {
    setStatus('connecting');
    await signInAnonymously(getAuth(app!));
    if (stopped) return;

    const rootSnap = await getDoc(rootRef);
    if (!rootSnap.exists() || !rootSnap.data()?.initialized) {
      // Premier lancement : on envoie les données déjà présentes sur cet appareil.
      await push();
      await writeBatch(database).set(rootRef, { initialized: true, createdAt: Date.now() }, { merge: true }).commit();
    }
    if (stopped) return;

    const firstSnapshotDone = new Set<string>();
    // On n'envoie rien tant que toutes les données serveur n'ont pas été reçues une première fois.
    let pendingFirst = arrayKeys.length + 1;
    const markFirstReceived = () => {
      pendingFirst -= 1;
      if (pendingFirst === 0) {
        ready = true;
        setStatus('synced');
        schedulePush();
      }
    };
    for (const key of arrayKeys) {
      const unsub = onSnapshot(collection(rootRef, key), snap => {
        const docs = new Map<string, StoredItem>();
        snap.forEach(d => {
          docs.set(d.id.replace(/∕/g, '/'), d.data() as StoredItem);
        });
        const remoteList = rebuildList(baseline[key] || [], docs);
        const remoteMap = toMap(remoteList);
        const isFirst = !firstSnapshotDone.has(key);
        firstSnapshotDone.add(key);
        const prevKnown = known[key];
        known[key] = remoteMap;
        applyRemote(prev => {
          // Au premier chargement, la version serveur fait foi (évite qu'un vieil
          // état local écrase les données partagées).
          const merged = isFirst ? remoteList : mergeWithLocalEdits(prev[key] || [], prevKnown, remoteList);
          return { ...prev, [key]: merged };
        });
        if (isFirst) markFirstReceived();
        else schedulePush();
      }, e => {
        console.error(`[firebase] écoute de "${key}" interrompue`, e);
        setStatus('error', e);
      });
      unsubs.push(unsub);
    }

    let rootReceived = false;
    unsubs.push(onSnapshot(rootRef, snap => {
      const data = snap.data() || {};
      const updates: Record<string, any> = {};
      for (const key of objectKeys) {
        const json = data[`obj_${key}`];
        if (typeof json === 'string' && json !== knownObjects[key]) {
          knownObjects[key] = json;
          updates[key] = JSON.parse(json);
        }
      }
      if (Object.keys(updates).length > 0) applyRemote(prev => ({ ...prev, ...updates }));
      if (!rootReceived) {
        rootReceived = true;
        markFirstReceived();
      }
    }));
  }

  init().catch(e => {
    console.error('[firebase] connexion impossible, l\'app reste en mode local', e);
    setStatus('error', e);
  });

  return {
    notifyLocalChange: schedulePush,
    stop: () => {
      stopped = true;
      if (pushTimer) clearTimeout(pushTimer);
      unsubs.forEach(u => u());
    },
  };
}
