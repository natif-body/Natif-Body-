import React from 'react';
import { useAppContext } from '../store/AppContext';
import { Utensils, Sparkles, Clock, CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';

interface Props {
  onOpenQuestionnaire: () => void;
  onOpenNutriCoaching: () => void;
}

export const AdherentNutritionBanner: React.FC<Props> = ({ 
  onOpenQuestionnaire, 
  onOpenNutriCoaching 
}) => {
  const { currentUser } = useAppContext();

  const isNutritionEnabled = currentUser.hasNatifFood !== false && currentUser.hasNutriCoaching !== false;
  const hasBaseKcal = Boolean(currentUser.settings?.baseKcal && currentUser.settings.baseKcal > 0);

  // Determine state of nutrition module for this adherent
  const isPlanActive = isNutritionEnabled && hasBaseKcal && (
    currentUser.nutritionQuestionnaireStatus === 'disponible' ||
    (!currentUser.nutritionQuestionnaireStatus && currentUser.status !== 'pending')
  );
  const isPendingValidation = isNutritionEnabled && !isPlanActive && (
    currentUser.nutritionQuestionnaireStatus === 'envoye' ||
    currentUser.nutritionQuestionnaireStatus === 'en_validation'
  );
  const hasStartedNutrition = isPlanActive || isPendingValidation;

  return (
    <div className="w-full">
      {/* STATE 1: NOT YET SUBMITTED OR RESET BY COACH */}
      {!hasStartedNutrition && (
        <div className="bg-gradient-to-r from-emerald-950/60 via-zinc-900 to-zinc-900 border-2 border-emerald-500/40 rounded-3xl p-5 sm:p-6 relative overflow-hidden shadow-xl">
          <div className="absolute -right-8 -top-8 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-black uppercase tracking-wider">
                <Utensils className="w-3.5 h-3.5" />
                <span>Module Complémentaire • Natif Food</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                {isNutritionEnabled ? 'Accès à ton module de nutrition personnalisé' : 'Module Natif Food non configuré'}
              </h3>
              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
                {isNutritionEnabled 
                  ? 'Remplis ton questionnaire alimentaire (objectifs, intolérances, aliments préférés). Dès validation, ton coach prépare et ajuste ton plan alimentaire sur-mesure.'
                  : 'Aucun plan alimentaire n’est actif pour le moment. Remplissez votre questionnaire pour transmettre vos besoins à votre coach.'}
              </p>
            </div>

            <div className="flex-shrink-0">
              <button
                onClick={onOpenQuestionnaire}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 fill-zinc-950" />
                <span>Remplir mon questionnaire nutrition</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATE 2: QUESTIONNAIRE TRANSMITTED - WAITING FOR COACH VALIDATION */}
      {hasStartedNutrition && isPendingValidation && (
        <div className="bg-gradient-to-r from-amber-950/40 via-zinc-900 to-zinc-900 border-2 border-amber-500/50 rounded-3xl p-5 sm:p-6 relative overflow-hidden shadow-xl">
          <div className="absolute -right-8 -top-8 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-[11px] font-black uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5 animate-pulse" />
                <span>Natif Food • Questionnaire transmis au coach</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Plan alimentaire en cours de validation par votre coach
              </h3>
              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
                Vos données ont bien été transmises sur l'espace coach Natif Food. Votre coach valide et ajuste vos macros avant mise en ligne.
              </p>
            </div>

            <div className="flex-shrink-0 flex items-center gap-3">
              <button
                onClick={onOpenQuestionnaire}
                className="w-full sm:w-auto px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-all border border-zinc-700 flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5 text-zinc-400" />
                <span>Modifier mes réponses</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATE 3: VALIDATED BY COACH - ACTIVE PLAN */}
      {isPlanActive && (
        <div className="bg-gradient-to-r from-emerald-950/50 via-zinc-900 to-zinc-900 border-2 border-emerald-500/50 rounded-3xl p-5 sm:p-6 relative overflow-hidden shadow-xl">
          <div className="absolute -right-8 -top-8 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-black uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Natif Food • Plan validé & disponible</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Votre plan alimentaire Natif Food est prêt
              </h3>
              <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed">
                Retrouvez vos repas sur-mesure d'entraînement et de repos ({currentUser.settings?.baseKcal || 2000} kcal), vos macros, liste de courses et extra.
              </p>
            </div>

            <div className="flex-shrink-0">
              <button
                onClick={onOpenNutriCoaching}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <span>Ouvrir mon Natif Food</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
