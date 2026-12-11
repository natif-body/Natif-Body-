// Fonction serverless Vercel : sert toutes les routes /api/* avec la même app Express
// que le serveur local. Variable d'environnement requise sur Vercel : GEMINI_API_KEY.
import { createApiApp } from '../apiApp';

export const config = { maxDuration: 120 };

export default createApiApp();
