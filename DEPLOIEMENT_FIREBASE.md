# Mise en ligne

## Option recommandée : Vercel (site + API) + Firebase (base de données)

Pas besoin du forfait Blaze de Firebase : Vercel héberge le site et les routes `/api/*` (Gemini, via `api/[...path].ts`), Firebase ne sert que pour Firestore.

1. **Firebase** (console) : créer le projet, activer Firestore (`europe-west1`) et Authentication > Anonyme, ajouter une app Web. Dans **Firestore > Règles**, coller le contenu de `firestore.rules` puis Publier.
2. **Vercel** : *Add New > Project* > importer le dépôt GitHub `natif-body/Natif-Body-`. Ajouter les variables d'environnement : `GEMINI_API_KEY` et les `VITE_FIREBASE_*` (voir `.env.example`). Deploy.
3. Ensuite, chaque `git push` republie automatiquement le site.

Limite Vercel : 4,5 Mo par requête (photos/audio envoyés à l'IA).

---

# Variante : tout sur Firebase

L'app est prête pour Firebase :

- **Firebase Hosting** sert le site (dossier `dist/`).
- **Cloud Functions** (`functions/`) fait tourner les routes `/api/*` (Gemini) : même code que le serveur local (`api.ts`).
- **Firestore** garde les données (clients, suivis, programmes, aliments modifiés…), partagées entre tous les appareils en temps réel.

Sans configuration Firebase, l'app fonctionne comme avant, en local (localStorage).

## 1. Créer le projet (une seule fois, dans le navigateur)

1. Sur https://console.firebase.google.com, créez un projet (ex. `natif-body`).
2. **Build > Firestore Database** > Créer une base (région `europe-west1`, mode production).
3. **Build > Authentication** > Commencer > activez **Anonyme**.
4. **Paramètres du projet > Vos applications** > ajoutez une app **Web** et copiez la config dans un fichier `.env.production` (voir `.env.example`, variables `VITE_FIREBASE_*`).
5. Les Cloud Functions (pour Gemini) nécessitent le **forfait Blaze** (paiement à l'usage, avec un quota gratuit). Sans Blaze, seul `npm run deploy:web` fonctionne et les fonctions IA ne répondront pas.

## 2. Déployer

```bash
npx firebase login
npx firebase use --add          # choisir le projet, alias "default"
npx firebase functions:secrets:set GEMINI_API_KEY
npm --prefix functions install
npm run deploy                  # site + API + règles Firestore
```

Site seul + base de données (sans l'API Gemini) : `npm run deploy:web`.

## Tester en local avec l'émulateur

```bash
npm run emulators
```
puis lancez l'app avec `VITE_FIREBASE_EMULATOR=true` et une config factice (`VITE_FIREBASE_PROJECT_ID=demo-natif-body`, `VITE_FIREBASE_API_KEY=demo`).

## Sécurité : à faire ensuite

La connexion Firebase est pour l'instant **anonyme** : toute personne qui ouvre l'adresse du site peut lire et modifier les données (dont les bilans sanguins). Avant d'y mettre de vraies données clients, il faut de vrais comptes (email + mot de passe) et des règles Firestore par rôle (coach / client).
