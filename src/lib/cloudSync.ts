/**
 * Synchronisation de l'état de l'app avec Firestore.
 *
 * Chaque liste de l'état (users, tracking, bloodTests…) correspond à une collection Firestore,
 * avec un document par élément. Le contenu est stocké en JSON dans le champ `json`
 * (évite les limites de Firestore sur les tableaux imbriqués et les valeurs undefined),
 * et `_owner` indique l'adhérent propriétaire : c'est ce champ que les règles de sécurité vérifient.
 */
import {
  collection, doc, onSnapshot, query, where, setDoc, deleteDoc, Unsubscribe, serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';

export type SessionMode = 'staff' | 'client';
export interface Session { mode: SessionMode; userId: string; uid: string; email: string }

/** Listes privées : chaque élément appartient à un adhérent. */
export const OWNED_KEYS = [
  'alerts', 'history', 'messages', 'changeRequests', 'notifications', 'licenses', 'subscriptions',
  'checkIns', 'tracking', 'extras', 'activities', 'bloodTests', 'workoutLogs', 'personalRecords',
  'sportsMessages', 'bilanRequests',
] as const;

/** Catalogues partagés (lisibles par tous les comptes, modifiés par le staff). */
export const CATALOG_KEYS = ['foods', 'prepMyMeals', 'supplements', 'exercises', 'workoutPrograms', 'mealPlans'] as const;

export const ALL_KEYS = ['users', ...OWNED_KEYS, ...CATALOG_KEYS] as const;
export type SyncKey = typeof ALL_KEYS[number];

export function ownerOf(key: string, item: any): string {
  if (!item) return '';
  if (key === 'users') return item.id;
  if (key === 'notifications') return item.userId || '';
  if (key === 'bilanRequests') return item.createdUserId || '';
  if (key === 'mealPlans') return item.clientId || '_catalog';
  if ((CATALOG_KEYS as readonly string[]).includes(key)) return '_catalog';
  return item.clientId || item.userId || '';
}

export function docIdOf(key: string, item: any): string {
  const raw = key === 'tracking' && !item.id ? `${item.clientId}_${item.date}` : String(item.id ?? '');
  return raw.replace(/\//g, '_');
}

export const toJson = (item: any) => JSON.stringify(item);

function encode(key: string, item: any) {
  const data: Record<string, any> = { _owner: ownerOf(key, item), json: toJson(item), updatedAt: serverTimestamp() };
  if (key === 'users') {
    data.role = item.role || 'client';
    data.email = String(item.email || '').trim().toLowerCase();
    if (item.pin) data.pin = String(item.pin).toUpperCase();
  }
  return data;
}

export function decode(key: string, data: any): any | null {
  try {
    const item = JSON.parse(data.json);
    if (key === 'users') {
      // Les champs protégés par les règles font foi.
      if (data.role) item.role = data.role;
      if (data.email) item.email = data.email;
    }
    return item;
  } catch {
    return null;
  }
}

type RemoteHandler = (key: SyncKey, items: any[]) => void;

export class CloudSync {
  private session: Session;
  private onRemote: RemoteHandler;
  private onError: (msg: string) => void;
  private unsubs: Unsubscribe[] = [];
  /** Dernier contenu connu côté serveur, par collection : docId -> json */
  private synced = new Map<string, Map<string, string>>();
  /** Valeurs par défaut des catalogues (non stockées tant qu'elles ne sont pas modifiées). */
  private defaults = new Map<string, Map<string, string>>();
  private lastRefs = new Map<string, any>();
  private inflight = new Map<string, Set<string>>();
  private loaded = new Set<string>();
  /** Éléments modifiés / supprimés par le serveur que l'état local n'a pas encore intégrés. */
  private freshChanged = new Map<string, Set<string>>();
  private freshRemoved = new Map<string, Set<string>>();
  private onAllLoaded?: () => void;

  constructor(session: Session, onRemote: RemoteHandler, onError: (msg: string) => void, defaults: Partial<Record<SyncKey, any[]>>) {
    this.session = session;
    this.onRemote = onRemote;
    this.onError = onError;
    for (const key of ALL_KEYS) {
      this.synced.set(key, new Map());
      this.inflight.set(key, new Set());
      this.freshChanged.set(key, new Set());
      this.freshRemoved.set(key, new Set());
      const d = new Map<string, string>();
      for (const it of defaults[key] || []) d.set(docIdOf(key, it), toJson(it));
      this.defaults.set(key, d);
    }
  }

  isStaff() { return this.session.mode === 'staff'; }

  start(onAllLoaded: () => void) {
    this.onAllLoaded = onAllLoaded;
    const { mode, userId } = this.session;
    for (const key of ALL_KEYS) {
      const col = collection(db, key);
      if (key === 'users' && mode === 'client') {
        this.unsubs.push(onSnapshot(doc(db, 'users', userId), snap => {
          this.receive(key, snap.exists() ? [{ id: snap.id, data: snap.data() }] : []);
        }, err => this.fail(key, err)));
        continue;
      }
      const isOwned = (OWNED_KEYS as readonly string[]).includes(key);
      const q = mode === 'client' && isOwned ? query(col, where('_owner', '==', userId)) : col;
      this.unsubs.push(onSnapshot(q, snap => {
        this.receive(key, snap.docs.map(d => ({ id: d.id, data: d.data() })));
      }, err => this.fail(key, err)));
    }
  }

  stop() {
    this.unsubs.forEach(u => u());
    this.unsubs = [];
  }

  private fail(key: string, err: any) {
    console.error(`[sync] ${key}`, err);
    this.onError(`Synchronisation impossible (${key}) : ${err?.code || err?.message || err}`);
    this.markLoaded(key);
  }

  private markLoaded(key: string) {
    if (this.loaded.has(key)) return;
    this.loaded.add(key);
    if (this.loaded.size === ALL_KEYS.length && this.onAllLoaded) {
      const cb = this.onAllLoaded;
      this.onAllLoaded = undefined;
      cb();
    }
  }

  private receive(key: SyncKey, docs: { id: string; data: any }[]) {
    const base = new Map<string, string>();
    const items: any[] = [];
    for (const d of docs) {
      const item = decode(key, d.data);
      if (!item) continue;
      base.set(d.id, toJson(item));
      items.push(item);
    }
    const prev = this.synced.get(key)!;
    const changed = this.freshChanged.get(key)!;
    const removed = this.freshRemoved.get(key)!;
    for (const [id, json] of base) {
      if (prev.get(id) !== json) { changed.add(id); removed.delete(id); }
    }
    for (const id of prev.keys()) {
      if (!base.has(id) && !this.inflight.get(key)!.has(id)) { removed.add(id); changed.delete(id); }
    }
    this.synced.set(key, base);
    this.onRemote(key, items);
    this.markLoaded(key);
  }

  /** Ids dont une écriture locale n'est pas encore confirmée (on garde la version locale). */
  pendingIds(key: string): Set<string> {
    return this.inflight.get(key) || new Set();
  }

  /** Version de référence d'un élément de catalogue (serveur, sinon valeur par défaut). */
  private baseline(key: string, id: string): string | undefined {
    return this.synced.get(key)!.get(id) ?? this.defaults.get(key)!.get(id);
  }

  private canWrite(key: string, item: any): boolean {
    if (this.isStaff()) return true;
    const me = this.session.userId;
    if (key === 'users') return item.id === me;
    if (key === 'notifications') return true;
    if (key === 'foods') return true;
    if (key === 'mealPlans') return item.clientId === me;
    if ((CATALOG_KEYS as readonly string[]).includes(key)) return false;
    return ownerOf(key, item) === me;
  }

  /** Envoie vers Firestore les différences entre l'état local et le serveur. */
  push(state: Record<string, any>) {
    for (const key of ALL_KEYS) {
      const list = state[key];
      if (!Array.isArray(list) || this.lastRefs.get(key) === list) continue;
      if (!this.loaded.has(key)) continue; // jamais d'écriture avant d'avoir reçu la version serveur
      this.lastRefs.set(key, list);
      const base = this.synced.get(key)!;
      const seen = new Set<string>();
      const changed = this.freshChanged.get(key)!;
      const removed = this.freshRemoved.get(key)!;
      for (const item of list) {
        if (!item) continue;
        const id = docIdOf(key, item);
        if (!id) continue;
        seen.add(id);
        const json = toJson(item);
        // L'état local n'a pas encore intégré la dernière version du serveur : on n'écrase rien.
        if (removed.has(id)) continue;
        if (changed.has(id)) {
          if (json === base.get(id)) changed.delete(id);
          continue;
        }
        if (json === this.baseline(key, id)) continue;
        if (!this.canWrite(key, item)) continue;
        base.set(id, json);
        this.write(key, id, item);
      }
      for (const id of Array.from(removed)) if (!seen.has(id)) removed.delete(id);
      for (const id of Array.from(base.keys())) {
        if (seen.has(id)) continue;
        if (changed.has(id)) continue; // arrivé du serveur, pas encore affiché localement
        const prev = decode(key, { json: base.get(id) });
        if (!this.canWrite(key, prev)) continue;
        base.delete(id);
        this.remove(key, id);
      }
    }
  }

  private write(key: string, id: string, item: any) {
    const pending = this.inflight.get(key)!;
    pending.add(id);
    const data = encode(key, item);
    if (data.json.length > 900_000) {
      pending.delete(id);
      this.onError("Un élément est trop lourd pour être enregistré (photos trop grandes). Réessaie avec des photos plus légères.");
      return;
    }
    setDoc(doc(db, key, id), data)
      .catch(err => {
        console.error(`[sync] écriture ${key}/${id}`, err);
        this.synced.get(key)!.delete(id);
        this.onError(`Enregistrement refusé (${key}) : ${err?.code || err?.message}`);
      })
      .finally(() => pending.delete(id));
    // Staff : un adhérent créé avec un code d'activation peut l'utiliser pour créer son mot de passe.
    if (key === 'users' && this.isStaff() && item.role === 'client' && item.pin && item.email) {
      setDoc(doc(db, 'activation', String(item.pin).toUpperCase()), {
        userId: item.id,
        email: String(item.email).trim().toLowerCase(),
      }).catch(err => console.warn('[sync] activation', err));
    }
  }

  private remove(key: string, id: string) {
    deleteDoc(doc(db, key, id)).catch(err => {
      console.error(`[sync] suppression ${key}/${id}`, err);
      this.onError(`Suppression refusée (${key}) : ${err?.code || err?.message}`);
    });
  }
}

/** Code d'activation à 8 caractères (sans 0/O/1/I pour éviter les confusions). */
export function generateActivationCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const arr = new Uint32Array(8);
  crypto.getRandomValues(arr);
  return Array.from(arr, n => chars[n % chars.length]).join('');
}
