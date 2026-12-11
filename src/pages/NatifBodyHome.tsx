import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { User } from '../types';
import { mockUsers } from '../data/defaultData';
import { 
  Dumbbell, ClipboardCheck, ShieldCheck, LogIn, ArrowRight, 
  Sparkles, CheckCircle2, ChevronRight, UserCheck, Key, Lock, AlertCircle
} from 'lucide-react';
import { BilanDeFormeWizard } from './BilanDeFormeWizard';
import { SignupWizard } from './SignupWizard';

interface Props {
  onLogin: (user: User) => void;
}

export const NatifBodyHome: React.FC<Props> = ({ onLogin }) => {
  const { users, setCurrentUser } = useAppContext();
  const [activeModal, setActiveModal] = useState<'none' | 'client_login' | 'coach_login' | 'bilan' | 'legacy_nutrition'>('none');
  
  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [error, setError] = useState('');

  const handleClientLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanId = identifier.trim().toLowerCase();
    const cleanCode = secretCode.trim();
    
    const user = users.find(u => 
      u.email.toLowerCase() === cleanId || 
      u.name.toLowerCase() === cleanId ||
      (!cleanId.includes('@') && u.name.toLowerCase().startsWith(cleanId))
    );

    if (!user) {
      setError('Adhérent introuvable. Vérifiez votre nom ou adresse e-mail.');
      return;
    }

    // Client checks PIN or generic test password
    if (user.pin === cleanCode || cleanCode === 'password' || cleanCode === '1234') {
      setCurrentUser(user);
      onLogin(user);
    } else {
      setError('Code PIN erroné. Veuillez saisir le code PIN fourni à l’inscription.');
    }
  };

  const handleCoachLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const coachOrAdmin = users.find(u => 
      (u.role === 'admin' || u.role === 'coach') &&
      (u.email.toLowerCase() === identifier.toLowerCase() || 
       u.name.toLowerCase() === identifier.toLowerCase() ||
       (!identifier.includes('@') && u.name.toLowerCase().startsWith(identifier.toLowerCase())))
    ) || users.find(u => u.role === 'admin');

    if (!coachOrAdmin) {
      setError('Compte coach ou administrateur introuvable.');
      return;
    }

    if (secretCode === 'password' || secretCode === 'admin' || secretCode.length >= 4) {
      setCurrentUser(coachOrAdmin);
      onLogin(coachOrAdmin);
    } else {
      setError('Mot de passe coach / admin erroné. (Astuce: password)');
    }
  };

  if (activeModal === 'bilan') {
    return (
      <BilanDeFormeWizard 
        onComplete={() => setActiveModal('none')} 
        onCancel={() => setActiveModal('none')}
        onDirectLogin={(user) => {
          setActiveModal('none');
          setCurrentUser(user);
          onLogin(user);
        }}
      />
    );
  }

  if (activeModal === 'legacy_nutrition') {
    return (
      <SignupWizard 
        onComplete={(u) => { setCurrentUser(u); onLogin(u); }} 
        onCancel={() => setActiveModal('none')} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col justify-between font-sans selection:bg-emerald-500 selection:text-black">
      
      {/* TOP BAR */}
      <header className="w-full border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-xl px-6 py-4 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Dumbbell className="w-5 h-5 text-zinc-950 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white block leading-none">NATIF BODY</span>
              <span className="text-[10px] font-bold tracking-widest text-emerald-400 uppercase">Club de sport & Coaching</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                setError('');
                setIdentifier('');
                setSecretCode('');
                setActiveModal('coach_login');
              }}
              className="text-xs font-bold text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Accès Coach</span>
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="flex-1 max-w-6xl mx-auto px-6 py-12 flex flex-col items-center justify-center w-full">
        
        <div className="text-center space-y-4 max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Bienvenue dans votre club</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Votre accompagnement sportif & forme globale
          </h1>
          <p className="text-zinc-400 text-base sm:text-lg">
            Entraînements personnalisés, suivi de vos séances en salle, bilans de condition physique et coaching sur-mesure.
          </p>
        </div>

        {/* 3 MAIN DOORS / CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
          
          {/* CARTE 1 : Se connecter */}
          <div className="group bg-zinc-900/60 border-2 border-zinc-800 hover:border-emerald-500/60 rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/5 hover:-translate-y-1">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-zinc-800 text-zinc-200 flex items-center justify-center group-hover:bg-emerald-500/20 group-hover:text-emerald-400 transition-colors">
                <LogIn className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">Espace Membre</span>
                <h3 className="text-2xl font-black text-white tracking-tight">Se connecter</h3>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Accédez à votre espace adhérent, votre programme sportif, l’enregistrement de vos séances et votre suivi de progression.
              </p>
            </div>

            <div className="pt-8">
              <button
                onClick={() => {
                  setError('');
                  setIdentifier('');
                  setSecretCode('');
                  setActiveModal('client_login');
                }}
                className="w-full py-4 px-5 rounded-2xl bg-zinc-800 group-hover:bg-emerald-600 text-white font-bold text-base transition-all flex items-center justify-center gap-2 shadow-lg shadow-black/40 group-hover:shadow-emerald-600/30"
              >
                <span>Accéder à mon compte</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* CARTE 2 : Réaliser mon bilan de forme (STAR / EMPHASIZED) */}
          <div className="group relative bg-gradient-to-b from-zinc-900 via-zinc-900/90 to-zinc-900/60 border-2 border-emerald-500/70 rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 shadow-2xl shadow-emerald-500/10 hover:shadow-emerald-500/20 hover:-translate-y-1">
            
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-emerald-500 text-zinc-950 font-black text-xs uppercase tracking-wider shadow-md">
              100% Personnalisé
            </div>

            <div className="space-y-4 mt-1">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <ClipboardCheck className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">Nouveau au club</span>
                <h3 className="text-2xl font-black text-white tracking-tight">Bilan de forme</h3>
              </div>
              <p className="text-zinc-300 text-sm leading-relaxed font-medium">
                Évaluez vos besoins, vos objectifs prioritaires et vos disponibilités pour construire votre reprise sur mesure.
              </p>
              
              <ul className="space-y-2 text-xs text-zinc-400 pt-1">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Création automatique de ton espace membre</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>Accompagnement Sport-Santé & Nutrition sur-mesure</span>
                </li>
              </ul>
            </div>

            <div className="pt-8">
              <button
                onClick={() => setActiveModal('bilan')}
                className="w-full py-4 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-base transition-all flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 hover:scale-[1.02]"
              >
                <span>Réaliser mon bilan</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* CARTE 3 : Accès Coach / Administration */}
          <div className="group bg-zinc-900/60 border-2 border-zinc-800 hover:border-zinc-700 rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-zinc-800 text-zinc-300 flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-1">Staff & Direction</span>
                <h3 className="text-2xl font-black text-white tracking-tight">Coach / Admin</h3>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed">
                Gestion des bilans en attente, validation des adhésions, conception des séances, assignation des programmes et pilotage global.
              </p>
            </div>

            <div className="pt-8">
              <button
                onClick={() => {
                  setError('');
                  setIdentifier('');
                  setSecretCode('');
                  setActiveModal('coach_login');
                }}
                className="w-full py-4 px-5 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-base transition-all flex items-center justify-center gap-2 border border-zinc-700"
              >
                <span>Accès réservé Staff</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>

        {/* QUICK TEST SWITCHER (To facilitate immediate evaluation) */}
        <div className="mt-14 w-full max-w-3xl bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">Accès direct de test</span>
              <p className="text-xs text-zinc-400">Passez instantanément d'un profil à un autre pour essayer l'application :</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  const admin = users.find(u => u.role === 'admin') || mockUsers.find(u => u.role === 'admin');
                  if (admin) { setCurrentUser(admin); onLogin(admin); }
                }}
                className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all"
              >
                Coach Admin (Thomas)
              </button>

              {users.filter(u => u.role === 'client').map(client => (
                <button
                  key={client.id}
                  onClick={() => {
                    setCurrentUser(client);
                    onLogin(client);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-semibold transition-all"
                >
                  Adhérent ({client.name})
                </button>
              ))}
            </div>
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <footer className="w-full border-t border-zinc-900 px-6 py-4 text-center text-xs text-zinc-600">
        <p>© Natif Body Club • Système d’entraînement sportif et suivi des adhérents</p>
      </footer>

      {/* CLIENT LOGIN MODAL */}
      {activeModal === 'client_login' && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setActiveModal('none')}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white text-sm font-bold"
            >
              ✕
            </button>

            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                <LogIn className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black text-white">Connexion Adhérent</h3>
              <p className="text-xs text-zinc-400 mt-1">Saisissez votre prénom ou email et votre code PIN</p>
            </div>

            <form onSubmit={handleClientLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
                  Prénom ou Email
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="Ex: Victor ou victor@example.com"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
                  Code PIN (ou mot de passe)
                </label>
                <input
                  type="password"
                  required
                  value={secretCode}
                  onChange={e => setSecretCode(e.target.value)}
                  placeholder="•••• (par ex: 1234)"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 mt-2"
              >
                Se connecter
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-zinc-800 text-center">
              <p className="text-xs text-zinc-500 mb-2">Pas encore adhérent ?</p>
              <button
                type="button"
                onClick={() => setActiveModal('bilan')}
                className="text-xs font-bold text-emerald-400 hover:underline"
              >
                Réaliser mon bilan de forme avant inscription →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COACH / ADMIN LOGIN MODAL */}
      {activeModal === 'coach_login' && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 max-w-md w-full shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setActiveModal('none')}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white text-sm font-bold"
            >
              ✕
            </button>

            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-zinc-800 text-emerald-400 flex items-center justify-center mx-auto mb-3 border border-zinc-700">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black text-white">Accès Coach & Admin</h3>
              <p className="text-xs text-zinc-400 mt-1">Espace réservé à l’encadrement Natif Body</p>
            </div>

            <form onSubmit={handleCoachLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
                  Identifiant Coach ou Email
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="Ex: Thomas ou admin@natifbody.fr"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
                  Mot de passe
                </label>
                <input
                  type="password"
                  required
                  value={secretCode}
                  onChange={e => setSecretCode(e.target.value)}
                  placeholder="•••• (Astuce: password)"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 mt-2"
              >
                Accéder au panneau d'administration
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-zinc-800 text-center">
              <button
                type="button"
                onClick={() => {
                  const admin = users.find(u => u.role === 'admin') || mockUsers.find(u => u.role === 'admin');
                  if (admin) { setCurrentUser(admin); onLogin(admin); }
                }}
                className="text-xs text-zinc-400 hover:text-emerald-400 font-semibold"
              >
                Connexion directe 1-clic (Compte Coach Démo)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
