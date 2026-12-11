import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { Zap } from 'lucide-react';

import { User } from '../types';
import { mockUsers } from '../data/defaultData';

interface LoginProps {
  onLogin: (user: User) => void;
}

import { SignupWizard } from './SignupWizard';

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const { users, setCurrentUser } = useAppContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();
    const user = users.find(u => 
      u.email.toLowerCase() === cleanEmail || 
      u.name.toLowerCase() === cleanEmail ||
      (!cleanEmail.includes('@') && u.name.toLowerCase().startsWith(cleanEmail))
    ); // Name or email
    
    if (user) {
      if (user.role === 'admin' || user.role === 'coach') {
        if (cleanPassword === 'password') { // Admin dummy password
          setCurrentUser(user);
          onLogin(user);
        } else {
          setError('Mot de passe (ou Code PIN pour les clients) incorrect pour le coach/admin. (Astuce: password)');
        }
      } else {
        // Client uses PIN
        if (user.pin === cleanPassword || cleanPassword === 'password') {
          setCurrentUser(user);
          onLogin(user);
        } else {
          setError('Code PIN incorrect.');
        }
      }
    } else {
      setError('Utilisateur non trouvé.');
    }
  };

  if (mode === 'signup') {
    return <SignupWizard onComplete={(u) => { setCurrentUser(u); onLogin(u); }} onCancel={() => setMode('login')} />;
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center text-emerald-500 mb-4">
          <Zap className="w-12 h-12" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-zinc-50">
          Connexion à Natif Food
        </h2>
        <p className="mt-2 text-center text-sm text-zinc-400">
          Votre plateforme de suivi nutritionnel & sportif Natif Training.
        </p>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-zinc-900 py-8 px-4 shadow sm:rounded-2xl sm:px-10 border border-zinc-800">
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-zinc-300">
                Email ou Prénom
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-zinc-700 rounded-lg shadow-sm placeholder-zinc-500 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 bg-zinc-950 text-zinc-50 sm:text-sm"
                  placeholder="thomas@example.com ou Thomas"
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-zinc-300">
                Code de connexion (Mot de passe pour admin)
              </label>
              <div className="mt-1">
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-zinc-700 rounded-lg shadow-sm placeholder-zinc-500 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 bg-zinc-950 text-zinc-50 sm:text-sm"
                  placeholder="••••"
                />
              </div>
            </div>
            {error && (
              <div className="text-red-500 text-sm">{error}</div>
            )}
            
            <div className="flex gap-4">
              <button
                type="submit"
                className="w-1/2 flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-zinc-900 transition-colors"
              >
                Se connecter
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="w-1/2 flex justify-center py-2 px-4 border border-emerald-600 rounded-lg shadow-sm text-sm font-medium text-emerald-500 hover:bg-emerald-950/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 focus:ring-offset-zinc-900 transition-colors"
              >
                S'inscrire
              </button>
            </div>
          </form>
          
          <div className="mt-6 border-t border-zinc-800 pt-6">
            <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4 text-center">Accès Rapide (Test)</p>
            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => {
                  const user = users.find(u => u.role === 'admin') || mockUsers.find(u => u.role === 'admin');
                  if (user) { setCurrentUser(user); onLogin(user); }
                }}
                className="w-full flex justify-center py-2 px-4 border border-zinc-700 rounded-lg shadow-sm text-sm font-medium text-emerald-500 bg-zinc-950 hover:bg-zinc-800 focus:outline-none transition-colors"
              >
                Connexion Coach / Admin
              </button>
              {users.filter(u => u.role === 'client').map(client => (
                <button
                  key={client.id}
                  type="button"
                  onClick={() => {
                    setCurrentUser(client); 
                    onLogin(client);
                  }}
                  className="w-full flex justify-center py-2 px-4 border border-zinc-700 rounded-lg shadow-sm text-sm font-medium text-zinc-300 bg-zinc-950 hover:bg-zinc-800 focus:outline-none transition-colors"
                >
                  Connexion Client ({client.name}){client.nutritionQuestionnaireStatus === 'envoye' ? ' (Plan à valider)' : client.nutritionQuestionnaireStatus === 'a_completer' ? ' (Nouveau)' : ''}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
