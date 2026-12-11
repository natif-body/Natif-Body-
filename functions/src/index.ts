import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { createApiApp } from '../../apiApp';

// Clé Gemini stockée dans Secret Manager :
//   firebase functions:secrets:set GEMINI_API_KEY
const GEMINI_API_KEY = defineSecret('GEMINI_API_KEY');

// Firebase Hosting redirige /api/** vers cette fonction (voir firebase.json).
export const api = onRequest(
  {
    region: 'europe-west1',
    secrets: [GEMINI_API_KEY],
    timeoutSeconds: 120,
    memory: '512MiB',
  },
  createApiApp(),
);
