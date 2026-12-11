import React, { useState } from 'react';
import {
  Sparkles,
  Dumbbell,
  Utensils,
  ArrowRight,
  CheckCircle2,
  Heart,
  Shield,
  X
} from 'lucide-react';
import { User } from '../../types';
import { useAppContext } from '../../store/AppContext';
import { SportQuestionnaireModal } from './SportQuestionnaireModal';
import { SignupWizard } from '../../pages/SignupWizard';

interface MemberOnboardingFlowProps {
  user: User;
  onComplete: () => void;
  onClose: () => void;
}

export const MemberOnboardingFlow: React.FC<MemberOnboardingFlowProps> = ({
  user,
  onComplete,
  onClose
}) => {
  const { users } = useAppContext();
  const liveUser = users.find(u => u.id === user.id) || user;

  const needsSport =
    liveUser.sportQuestionnaireStatus === 'a_completer' ||
    liveUser.sportQuestionnaireStatus === 'en_cours' ||
    !liveUser.sportQuestionnaireStatus;
  const needsNutri =
    liveUser.nutritionQuestionnaireStatus === 'a_completer' ||
    liveUser.nutritionQuestionnaireStatus === 'en_cours' ||
    !liveUser.nutritionQuestionnaireStatus;

  const [stage, setStage] = useState<'welcome' | 'sport' | 'nutrition'>('welcome');

  const displayFirstName =
    liveUser.bilanDeForme?.prenom ||
    liveUser.name?.split(' ')[0] ||
    'toi';

  if (stage === 'sport') {
    return (
      <SportQuestionnaireModal
        user={liveUser}
        unifiedMode={true}
        onBackToWelcome={() => setStage('welcome')}
        onNextToNutrition={() => {
          if (needsNutri) {
            setStage('nutrition');
          } else {
            onComplete();
          }
        }}
        onClose={onClose}
      />
    );
  }

  if (stage === 'nutrition') {
    return (
      <SignupWizard
        initialUser={liveUser}
        skipWelcome={true}
        unifiedFlow={true}
        onBackToSport={() => setStage('sport')}
        onComplete={() => onComplete()}
        onCancel={onClose}
      />
    );
  }

  // Stage === 'welcome'
  return (
    <div className="fixed inset-0 bg-zinc-950 z-50 flex flex-col items-center overflow-y-auto font-sans">
      {/* HEADER */}
      <div className="w-full max-w-3xl mx-auto pt-8 px-6 pb-4 flex justify-between items-center">
        <div className="w-9" />
        <span className="text-emerald-400 font-black text-xs tracking-widest uppercase">
          Natif Body • Finalisation d'inscription
        </span>
        <button
          type="button"
          onClick={onClose}
          title="Fermer"
          className="p-2 text-zinc-500 hover:text-white transition-colors rounded-full hover:bg-zinc-900"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* BODY */}
      <div className="flex-1 w-full max-w-2xl mx-auto px-6 py-6 flex flex-col justify-center space-y-7 animate-in fade-in slide-in-from-bottom-6 duration-500">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-black uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dernière petite étape avant de finir</span>
          </div>

          <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl mx-auto flex items-center justify-center border border-emerald-500/25 shadow-[0_0_35px_rgba(16,185,129,0.2)]">
            <Heart className="w-10 h-10 text-emerald-400" />
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Bienvenue <span className="text-emerald-400">{displayFirstName}</span> chez Natif Body !
          </h1>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
          <p className="text-zinc-200 text-base sm:text-lg leading-relaxed font-medium text-center">
            Pour valider ton inscription et démarrer au mieux ton accompagnement sport-santé, j’ai besoin de quelques informations rapides sur tes préférences d’entraînement et ta façon de t’alimenter.
          </p>
          <p className="text-xs sm:text-sm text-zinc-400 text-center leading-relaxed">
            Les infos de ton bilan de forme sont déjà pré-remplies ! En 3 minutes, ton coach aura tout ce qu’il faut pour préparer et valider ton programme complet.
          </p>

          {/* 2-STEP UNIFIED ROADMAP */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
              needsSport
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-zinc-950/70 border-zinc-800 opacity-75'
            }`}>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                    Partie 1
                  </span>
                  {!needsSport && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <h3 className="text-sm font-black text-white">Natif Training</h3>
                <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                  Tes envies sport-santé, ton rythme et l’option programme domicile & extérieur.
                </p>
              </div>
            </div>

            <div className={`p-4 rounded-2xl border flex items-start gap-3 ${
              needsNutri
                ? 'bg-zinc-950/80 border-zinc-800'
                : 'bg-zinc-950/70 border-zinc-800 opacity-75'
            }`}>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                <Utensils className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                    Partie 2
                  </span>
                  {!needsNutri && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                </div>
                <h3 className="text-sm font-black text-white">Natif Food</h3>
                <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                  Tes habitudes et packs d’aliments préférés pour créer ton plan alimentaire.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-center gap-2 text-xs text-zinc-400">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Ton coach validera ensuite tes deux plans avant de débloquer ton suivi complet.</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (needsSport) {
              setStage('sport');
            } else if (needsNutri) {
              setStage('nutrition');
            } else {
              onComplete();
            }
          }}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xl font-black py-5 rounded-2xl transition-all shadow-[0_0_25px_rgba(16,185,129,0.3)] hover:scale-[1.01]"
        >
          <span>C'est parti !</span>
          <ArrowRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
