import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { User } from '../types';
import { 
  Dumbbell, ClipboardCheck, ShieldCheck, LogIn, ArrowRight, 
  Sparkles, CheckCircle2, ChevronRight, UserCheck, Key, Lock, AlertCircle
} from 'lucide-react';
import { BilanDeFormeWizard } from './BilanDeFormeWizard';
import { SignupWizard } from './SignupWizard';

interface Props {
  onHoldEntry: (hold: boolean) => void;
}

export const NatifBodyHome: React.FC<Props> = ({ onHoldEntry }) => {
  const { signIn, activateAccount, createStaffPassword, authStatus, testModeEnabled, enterTestMode } = useAppContext();
  const [activeModal, setActiveModalRaw] = useState<'none' | 'client_login' | 'coach_login' | 'bilan' | 'legacy_nutrition'>('none');
  const setActiveModal = (m: typeof activeModal) => {
    onHoldEntry(m === 'bilan');
    setActivationMode(false);
    setActiveModalRaw(m);
  };
  const onLogin = (_u?: User) => {};
  
  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [activationCode, setActivationCode] = useState('');
  const [activationMode, setActivationMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const statusMessage =
    authStatus === 'unverified'
      ? "Vérifie d'abord ton adresse e-mail : on vient de t'envoyer un lien. Clique dessus puis reconnecte-toi."
      : authStatus === 'no_account'
        ? "Ce compte n'est relié à aucune fiche adhérent. Si ton coach t'a donné un code d'activation, utilise « Première connexion »."
        : '';

  const handleClientLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (activationMode) {
        if (secretCode.trim().length < 6) throw new Error('Choisis un mot de passe d’au moins 6 caractères.');
        await activateAccount(identifier, activationCode, secretCode.trim());
      } else {
        await signIn(identifier, secretCode);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCoachLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (activationMode) {
        if (secretCode.trim().length < 6) throw new Error('Choisis un mot de passe d’au moins 6 caractères.');
        await createStaffPassword(identifier, secretCode.trim());
      } else {
        await signIn(identifier, secretCode);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (activeModal === 'bilan') {
    return (
      <BilanDeFormeWizard 
        onComplete={() => setActiveModal('none')} 
        onCancel={() => setActiveModal('none')}
        onDirectLogin={(u) => {
          // retour à l'accueil, fenêtre « Se connecter » ouverte avec son e-mail
          setIdentifier(u.email || '');
          setSecretCode('');
          setError('');
          setActiveModal('client_login');
        }}
      />
    );
  }

  if (activeModal === 'legacy_nutrition') {
    return (
      <SignupWizard 
 onComplete={() => {}} 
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

        {testModeEnabled && (
          <div className="mt-14 w-full max-w-3xl bg-amber-500/10 border border-amber-500/40 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">Phase de test</span>
              <p className="text-xs text-zinc-300">Entre sans mot de passe en Coach Admin, puis utilise « Voir comme » en haut de l'écran pour passer sur n'importe quel adhérent.</p>
            </div>
            <button
              onClick={async () => { setError(''); try { await enterTestMode(); } catch (e: any) { setError(e.message); } }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-black whitespace-nowrap"
            >
              Accès direct de test
            </button>
          </div>
        )}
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
              <h3 className="text-2xl font-black text-white">{activationMode ? 'Première connexion' : 'Connexion Adhérent'}</h3>
              <p className="text-xs text-zinc-400 mt-1">{activationMode ? "Saisis ton e-mail, le code d'activation donné par ton coach, puis choisis ton mot de passe" : 'Saisis ton e-mail et ton mot de passe'}</p>
            </div>

            <form onSubmit={handleClientLogin} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
                  Email
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="ton.email@exemple.fr"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                {activationMode && (
                  <div className="mb-4">
                    <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
                      Code d'activation
                    </label>
                    <input
                      type="text"
                      required
                      value={activationCode}
                      onChange={e => setActivationCode(e.target.value.toUpperCase())}
                      placeholder="Ex : K7M2QX9P"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white tracking-widest font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}
                <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider block mb-1">
                  {activationMode ? 'Choisis ton mot de passe' : 'Mot de passe'}
                </label>
                <input
                  type="password"
                  autoComplete={activationMode ? 'new-password' : 'current-password'}
                  required
                  minLength={6}
                  value={secretCode}
                  onChange={e => setSecretCode(e.target.value)}
                  placeholder="••••••"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {(error || statusMessage) && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error || statusMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 mt-2"
              >
                {busy ? 'Connexion…' : activationMode ? 'Activer mon compte' : 'Se connecter'}
              </button>
              <button
                type="button"
                onClick={() => { setError(''); setActivationMode(!activationMode); }}
                className="w-full text-xs font-semibold text-zinc-400 hover:text-emerald-400"
              >
                {activationMode ? "J'ai déjà un mot de passe" : "Première connexion avec un code d'activation ?"}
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
                  Email
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="ton.email@natif-body.fr"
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
                  placeholder="••••••"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {(error || statusMessage) && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error || statusMessage}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 mt-2"
              >
                {busy ? 'Connexion…' : activationMode ? 'Créer mon mot de passe' : "Accéder au panneau d'administration"}
              </button>
              <button
                type="button"
                onClick={() => { setError(''); setActivationMode(!activationMode); }}
                className="w-full text-xs font-semibold text-zinc-400 hover:text-emerald-400"
              >
                {activationMode ? "J'ai déjà un mot de passe" : 'Première connexion ? Créer mon mot de passe'}
              </button>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
