import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuration web du projet Firebase « Natif NutriCoaching » (compte bodynatif@gmail.com).
// Ces identifiants ne sont pas secrets : la protection des données est assurée par firestore.rules.
const firebaseConfig = {
  apiKey: 'AIzaSyBgFtKKDaNLy_N3hHPA5jtEyx2cB8DZock',
  authDomain: 'natif-nutricoaching.firebaseapp.com',
  projectId: 'natif-nutricoaching',
  storageBucket: 'natif-nutricoaching.firebasestorage.app',
  messagingSenderId: '748299695050',
  appId: '1:748299695050:web:e6b1694cd1f5d52fba9533',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
// Cache en mémoire uniquement : rien ne reste sur l'appareil après déconnexion.
export const db = getFirestore(firebaseApp);

// Ajoute automatiquement le jeton de connexion aux appels de l'API IA du serveur (/api/...).
const originalFetch = window.fetch.bind(window);
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const isApi = url.startsWith('/api/') || url.startsWith(`${window.location.origin}/api/`);
  if (isApi && auth.currentUser) {
    const token = await auth.currentUser.getIdToken();
    const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
    headers.set('Authorization', `Bearer ${token}`);
    return originalFetch(input, { ...init, headers });
  }
  return originalFetch(input, init);
};
