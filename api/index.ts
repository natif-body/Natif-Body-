// Point d'entrée Vercel : toutes les routes /api/* passent par l'application Express des fonctions IA.
import { createApiApp } from '../server/apiApp.js';

export default createApiApp();
