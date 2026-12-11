import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { WorkoutSession, WorkoutProgram } from '../../types';
import { getProgramSessions } from '../../data/sportsData';
import { 
  Dumbbell, Play, Calendar, TrendingUp, AlertTriangle, 
  CheckCircle2, Sparkles, Trophy, ArrowRight, MessageSquare, 
  Flame, Heart, Clock, Utensils, ShieldAlert, ChevronRight, Home
} from 'lucide-react';
import { SportSessionExecution } from './SportSessionExecution';
import { AdherentNutritionBanner } from '../../components/AdherentNutritionBanner';

interface Props {
  onNavigateToTab: (tab: string) => void;
  onOpenNutritionWizard?: () => void;
  onOpenNutriCoaching?: () => void;
}

export const SportDashboard: React.FC<Props> = ({ 
  onNavigateToTab, 
  onOpenNutritionWizard, 
  onOpenNutriCoaching 
}) => {
  const { 
    currentUser, 
    workoutPrograms, 
    workoutLogs, 
    personalRecords, 
    activateNutriCoachingForUser,
    clearPainAlert,
    reportPainAlert 
  } = useAppContext();

  const [activeSession, setActiveSession] = useState<{ session: WorkoutSession; programId: string } | null>(null);
  const [showPainModal, setShowPainModal] = useState(false);
  const [showWaitingModal, setShowWaitingModal] = useState(false);
  const [painInput, setPainInput] = useState('');

  const isSportUnlocked = currentUser.sportProgramStatus === 'disponible';

  // Find user's assigned club program
  const clubPrograms = workoutPrograms.filter(p => p.programLocation !== 'domicile_exterieur');
  const userProgram = workoutPrograms.find(p => p.id === currentUser.assignedProgramId) || clubPrograms[0] || workoutPrograms[0];
  const programSessions = getProgramSessions(userProgram);

  // Find optional Home & Outdoor supplemental program
  const homeOutdoorProgram = currentUser.assignedHomeOutdoorProgramId
    ? workoutPrograms.find(p => p.id === currentUser.assignedHomeOutdoorProgramId)
    : undefined;
  const homeOutdoorSessions = homeOutdoorProgram ? getProgramSessions(homeOutdoorProgram) : [];

  const userLogs = workoutLogs.filter(l => l.userId === currentUser.id).slice(0, 5);
  const userRecords = personalRecords.filter(r => r.userId === currentUser.id);

  const handleStartSession = (session: WorkoutSession) => {
    if (!isSportUnlocked) {
      setShowWaitingModal(true);
      return;
    }
    setActiveSession({
      session,
      programId: userProgram?.id || 'prog_fullbody_sante'
    });
  };

  const handleStartHomeOutdoorSession = (session: WorkoutSession) => {
    if (!homeOutdoorProgram) return;
    setActiveSession({
      session,
      programId: homeOutdoorProgram.id
    });
  };

  const handleSavePain = () => {
    if (painInput.trim().length > 0) {
      reportPainAlert(currentUser.id, painInput.trim());
      setPainInput('');
      setShowPainModal(false);
    }
  };

  if (activeSession) {
    return (
      <SportSessionExecution
        session={activeSession.session}
        programId={activeSession.programId}
        onFinish={() => setActiveSession(null)}
        onCancel={() => setActiveSession(null)}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-8 font-sans">
      
      {/* MODULE NUTRITION ADHERENT (TOP OF PAGE) */}
      <AdherentNutritionBanner
        onOpenQuestionnaire={onOpenNutritionWizard || (() => onNavigateToTab('plan'))}
        onOpenNutriCoaching={onOpenNutriCoaching || (() => onNavigateToTab('plan'))}
      />

      {/* WELCOME BANNER */}
      <div className="bg-gradient-to-r from-zinc-900 via-zinc-900 to-zinc-950 border border-zinc-800 rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Dumbbell className="w-3.5 h-3.5" />
              <span>Espace Sport & Entraînement</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Bonjour, {currentUser.name}
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base max-w-xl">
              Votre programme actif : <span className="text-white font-bold">{userProgram?.title || 'Entraînement Personnalisé'}</span> ({userProgram?.level})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowPainModal(true)}
              className="px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-amber-400 border border-zinc-700 text-xs font-bold transition-all flex items-center gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Signaler une douleur</span>
            </button>

            <button
              onClick={() => onNavigateToTab('sport_messages')}
              className="px-4 py-3 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-bold transition-all flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Contacter mon coach</span>
            </button>
          </div>
        </div>
      </div>

      {/* PROGRAM WAITING BANNER IF NOT UNLOCKED */}
      {!isSportUnlocked && (
        <div className="bg-amber-500/10 border-2 border-amber-500/30 rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                Programme sportif en cours de préparation
              </span>
              <h3 className="text-lg font-black text-white mt-0.5">
                Ton coach est en train de préparer ton programme personnalisé
              </h3>
              <p className="text-xs text-zinc-300 mt-1 max-w-xl">
                Tu recevras une notification dès qu’il sera prêt. En attendant, tu peux suivre l'avancement et revoir tes réponses.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateToTab('onboarding_preparation')}
            className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-xs transition-all shadow-lg shadow-amber-500/20 whitespace-nowrap self-start md:self-center"
          >
            Suivre mon accompagnement
          </button>
        </div>
      )}

      {/* PAIN ALERT BANNER IF ACTIVE */}
      {currentUser.painAlert && (
        <div className="bg-amber-500/10 border-2 border-amber-500/40 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in slide-in-from-top-2">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">Alerte douleur enregistrée</span>
              <p className="text-sm font-semibold text-white mt-0.5">{currentUser.painAlert}</p>
              <span className="text-xs text-zinc-400">Votre coach est informé et adapte vos mouvements en conséquence.</span>
            </div>
          </div>
          <button
            onClick={() => clearPainAlert(currentUser.id)}
            className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-xs font-bold text-zinc-300 border border-zinc-700 transition-colors whitespace-nowrap self-start sm:self-center"
          >
            Douleur disparue
          </button>
        </div>
      )}

      {/* WORKOUT SESSIONS (MAIN CLUB PROGRAM) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Tes séances au club Natif Body</h2>
            <p className="text-xs text-zinc-400">Clique sur une séance pour lancer son exécution et enregistrer tes séries</p>
          </div>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            {userProgram?.frequencyHebdo || 3} séances / semaine
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {programSessions.length === 0 ? (
            <div className="p-8 text-center bg-zinc-900/40 border border-zinc-800 rounded-3xl col-span-full">
              <p className="text-zinc-400 text-sm">Aucune séance active dans ce programme pour le moment.</p>
            </div>
          ) : (
            programSessions.map((session, sIdx) => {
              const exercisesList = Array.isArray(session.exercises) ? session.exercises : [];
              return (
                <div
                  key={session.id || `sess_${sIdx}`}
                  className="bg-zinc-900/70 border border-zinc-800 hover:border-emerald-500/50 rounded-3xl p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-xl hover:shadow-emerald-500/5 group"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-12 h-12 rounded-2xl bg-zinc-800 text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                        <Dumbbell className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-mono font-bold text-zinc-500 bg-zinc-800/80 px-2.5 py-1 rounded-lg">
                        {session.estimatedDurationMinutes || session.estimatedDurationMin || 45} min
                      </span>
                    </div>

                    <div>
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                        Séance {sIdx + 1}
                      </span>
                      <h3 className="text-xl font-black text-white">{session.name || session.title}</h3>
                      <p className="text-xs text-zinc-400 mt-1">{session.focus || session.description || 'Entraînement complet'}</p>
                    </div>

                    {/* Exercises preview */}
                    <div className="space-y-1.5 pt-2 border-t border-zinc-800/80">
                      <span className="text-[11px] font-bold text-zinc-500 uppercase">Exercices ({exercisesList.length}) :</span>
                      <ul className="text-xs text-zinc-300 space-y-1">
                        {exercisesList.slice(0, 4).map((ex, i) => {
                          const setsCount = typeof ex.sets === 'number' ? ex.sets : (Array.isArray(ex.sets) ? ex.sets.length : 3);
                          const repsCount = typeof ex.reps === 'string' ? ex.reps : (ex.reps ? String(ex.reps) : (Array.isArray(ex.sets) && ex.sets[0]?.targetReps ? String(ex.sets[0].targetReps) : '10'));
                          return (
                            <li key={i} className="truncate flex items-center gap-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              <span>{ex.exerciseName || `Exercice ${i+1}`} ({setsCount}x{repsCount})</span>
                            </li>
                          );
                        })}
                        {exercisesList.length > 4 && (
                          <li className="text-[11px] text-zinc-500 pl-3">
                            + {exercisesList.length - 4} autres exercices
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-6">
                    <button
                      onClick={() => handleStartSession(session)}
                      className="w-full py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 group-hover:scale-[1.01]"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Démarrer cette séance</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* HOME & OUTDOOR SUPPLEMENTAL PROGRAM (AUTO-UNLOCKED WHEN OPTED IN) */}
      {homeOutdoorProgram && homeOutdoorSessions.length > 0 && (
        <div className="space-y-4 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 flex items-center justify-center shrink-0 mt-0.5">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Mon programme complémentaire (Domicile & Extérieur)
                  </h2>
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {homeOutdoorProgram.title} — {homeOutdoorProgram.description}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-sky-400 bg-sky-500/10 px-3 py-1 rounded-full border border-sky-500/25 self-start sm:self-center shrink-0">
              Sans matériel • Disponible
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {homeOutdoorSessions.map((session, sIdx) => {
              const exercisesList = Array.isArray(session.exercises) ? session.exercises : [];
              return (
                <div
                  key={session.id || `home_sess_${sIdx}`}
                  className="bg-zinc-900/70 border border-sky-500/30 hover:border-sky-400/60 rounded-3xl p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-xl hover:shadow-sky-500/5 group"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="w-11 h-11 rounded-2xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
                        <Home className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-mono font-bold text-sky-300 bg-sky-500/10 px-2.5 py-1 rounded-lg border border-sky-500/20">
                        {session.estimatedDurationMinutes || session.estimatedDurationMin || 30} min
                      </span>
                    </div>

                    <div>
                      <span className="text-xs font-bold text-sky-400 uppercase tracking-wider block">
                        Séance bonus {sIdx + 1} • {session.dayOfWeek || 'Libre'}
                      </span>
                      <h3 className="text-lg font-black text-white mt-0.5">{session.name || session.title}</h3>
                      <p className="text-xs text-zinc-400 mt-1">{session.focus || session.description}</p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-zinc-800/80">
                      <span className="text-[11px] font-bold text-zinc-500 uppercase">Exercices ({exercisesList.length}) :</span>
                      <ul className="text-xs text-zinc-300 space-y-1">
                        {exercisesList.map((ex, i) => {
                          const setsCount = typeof ex.sets === 'number' ? ex.sets : (Array.isArray(ex.sets) ? ex.sets.length : 3);
                          const repsCount = typeof ex.reps === 'string' ? ex.reps : (ex.reps ? String(ex.reps) : '12');
                          return (
                            <li key={i} className="truncate flex items-center gap-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                              <span>{ex.exerciseName || `Exercice ${i + 1}`} ({setsCount}x{repsCount})</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-5">
                    <button
                      onClick={() => handleStartHomeOutdoorSession(session)}
                      className="w-full py-3.5 px-4 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-sky-600/20"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Lancer cette séance bonus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2-COLUMN SECTION: PROGRESSION & RECENT LOGS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* RECORDS & MAX SNAPSHOT */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Trophy className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Records Personnels (Max)</h3>
            </div>
            <button
              onClick={() => onNavigateToTab('sport_progression')}
              className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>Voir tout</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {userRecords.length === 0 ? (
            <p className="text-xs text-zinc-500 italic py-6 text-center">
              Enregistrez vos premières séances pour voir vos records de charges apparaître ici !
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {userRecords.map(rec => (
                <div key={rec.id} className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-4 space-y-1">
                  <span className="text-xs text-zinc-400 truncate block font-medium">{rec.exerciseName}</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-white">{rec.maxWeightKg}</span>
                    <span className="text-xs font-bold text-emerald-400">kg</span>
                  </div>
                  <span className="text-[10px] text-zinc-500 block">Record du {rec.date}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RECENT WORKOUT HISTORY */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white">Dernières séances effectuées</h3>
            </div>
            <button
              onClick={() => onNavigateToTab('sport_progression')}
              className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1"
            >
              <span>Historique</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {userLogs.length === 0 ? (
            <p className="text-xs text-zinc-500 italic py-6 text-center">
              Aucune séance enregistrée pour le moment. Lancez votre première séance ci-dessus !
            </p>
          ) : (
            <div className="space-y-3">
              {userLogs.map(log => (
                <div key={log.id} className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-4 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold text-white block">{log.sessionName}</span>
                    <span className="text-xs text-zinc-400">{log.date} • {log.durationMinutes} min</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-emerald-400 block">{log.totalVolumeKg} kg volume</span>
                    <span className="text-[10px] text-zinc-500">{log.exercises.length} exercices</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* PAIN MODAL */}
      {showPainModal && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-amber-500/50 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-lg font-bold text-white">Signaler une contrainte physique</h3>
            </div>
            <p className="text-xs text-zinc-300">
              Une gêne articulaire, musculaire ou une blessure ? Renseignez les détails pour que le coach ajuste votre plan d'entraînement.
            </p>
            <textarea
              rows={3}
              value={painInput}
              onChange={e => setPainInput(e.target.value)}
              placeholder="Ex: Douleur au tendon rotulien droit lors des fentes..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-500"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowPainModal(false)}
                className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold hover:bg-zinc-700"
              >
                Annuler
              </button>
              <button
                onClick={handleSavePain}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold"
              >
                Transmettre au coach
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SPORT PROGRAM WAITING MODAL */}
      {showWaitingModal && (
        <div className="fixed inset-0 bg-zinc-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-amber-500/40 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-5 text-center animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
              <Clock className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Programme en cours de préparation</h3>
              <p className="text-xs text-zinc-300 mt-2 leading-relaxed">
                Ton coach est en train de préparer ton programme personnalisé. Tu recevras une notification dès qu’il sera prêt.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                onClick={() => setShowWaitingModal(false)}
                className="flex-1 py-3 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs transition-colors"
              >
                Fermer
              </button>
              <button
                onClick={() => {
                  setShowWaitingModal(false);
                  onNavigateToTab('onboarding_preparation');
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs transition-all shadow-lg shadow-amber-500/20"
              >
                Mon accompagnement
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
