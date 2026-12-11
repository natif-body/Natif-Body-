# Mise en ligne sur Firebase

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
