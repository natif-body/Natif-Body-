import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../store/AppContext';
import { WorkoutSession, WorkoutExercise, ExecutedWorkoutLog, PersonalRecord } from '../../types';
import { 
  Play, CheckCircle2, Clock, Dumbbell, AlertTriangle, 
  ArrowLeft, Plus, Check, RotateCcw, Flame, Trophy, Save
} from 'lucide-react';

interface Props {
  session: WorkoutSession;
  programId: string;
  onFinish: () => void;
  onCancel: () => void;
}

export const SportSessionExecution: React.FC<Props> = ({ session, programId, onFinish, onCancel }) => {
  const { currentUser, exercises, addWorkoutLog, addPersonalRecord, reportPainAlert } = useAppContext();

  // Timer states
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restSeconds, setRestSeconds] = useState<number | null>(null);
  const [isResting, setIsResting] = useState(false);

  // Exercise execution state
  interface ExSetState {
    setNumber: number;
    targetReps: string;
    targetWeightKg?: number;
    actualReps: number;
    actualWeightKg: number;
    completed: boolean;
  }

  interface ExState {
    exerciseId: string;
    exerciseName: string;
    targetRestSeconds: number;
    notes: string;
    sets: ExSetState[];
  }

  const [sessionExercises, setSessionExercises] = useState<ExState[]>(() => {
    const rawExercises = Array.isArray(session?.exercises) ? session.exercises : [];
    return rawExercises.map(we => {
      const exDef = exercises.find(e => e.id === we.exerciseId);
      const setsArr: ExSetState[] = [];
      const plannedList = we.plannedSets || (Array.isArray(we.sets) ? we.sets : null);
      if (plannedList && plannedList.length > 0) {
        plannedList.forEach((pSet, idx) => {
          const repsStr = pSet.targetReps ? String(pSet.targetReps) : (we.reps ? String(we.reps) : '10');
          setsArr.push({
            setNumber: pSet.setNumber || idx + 1,
            targetReps: repsStr,
            targetWeightKg: pSet.targetWeightKg || we.targetWeightKg || 0,
            actualReps: parseInt(repsStr) || 10,
            actualWeightKg: pSet.targetWeightKg || we.targetWeightKg || 0,
            completed: false
          });
        });
      } else {
        const numSets = typeof we.sets === 'number' ? we.sets : 3;
        const targetRepsStr = typeof we.reps === 'string' ? we.reps : (we.reps ? String(we.reps) : '10');
        for (let i = 1; i <= numSets; i++) {
          setsArr.push({
            setNumber: i,
            targetReps: targetRepsStr,
            targetWeightKg: we.targetWeightKg || 0,
            actualReps: parseInt(targetRepsStr) || 10,
            actualWeightKg: we.targetWeightKg || 0,
            completed: false
          });
        }
      }
      return {
        exerciseId: we.exerciseId,
        exerciseName: we.exerciseName || exDef?.name || 'Exercice',
        targetRestSeconds: we.restSeconds || we.targetRestSeconds || 90,
        notes: we.coachNotes || '',
        sets: setsArr
      };
    });
  });

  const [activeExIndex, setActiveExIndex] = useState(0);
  const [painReport, setPainReport] = useState('');
  const [showPainModal, setShowPainModal] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  // General session timer
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Rest timer countdown
  useEffect(() => {
    if (isResting && restSeconds !== null) {
      if (restSeconds <= 0) {
        setIsResting(false);
        setRestSeconds(null);
        return;
      }
      const restInterval = setInterval(() => {
        setRestSeconds(prev => (prev !== null && prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(restInterval);
    }
  }, [isResting, restSeconds]);

  const startRestTimer = (seconds: number) => {
    setRestSeconds(seconds);
    setIsResting(true);
  };

  const toggleSetComplete = (exIdx: number, setIdx: number) => {
    setSessionExercises(prev => {
      const next = [...prev];
      const ex = { ...next[exIdx] };
      const setList = [...ex.sets];
      const currentSet = { ...setList[setIdx] };
      currentSet.completed = !currentSet.completed;
      setList[setIdx] = currentSet;
      ex.sets = setList;
      next[exIdx] = ex;

      // If marked complete, trigger rest timer
      if (currentSet.completed) {
        startRestTimer(ex.targetRestSeconds);
      }
      return next;
    });
  };

  const updateSetValues = (exIdx: number, setIdx: number, field: 'actualReps' | 'actualWeightKg', val: number) => {
    setSessionExercises(prev => {
      const next = [...prev];
      const ex = { ...next[exIdx] };
      const setList = [...ex.sets];
      setList[setIdx] = { ...setList[setIdx], [field]: val };
      ex.sets = setList;
      next[exIdx] = ex;
      return next;
    });
  };

  const addSetToExercise = (exIdx: number) => {
    setSessionExercises(prev => {
      const next = [...prev];
      const ex = { ...next[exIdx] };
      const lastSet = ex.sets[ex.sets.length - 1];
      const newSet: ExSetState = {
        setNumber: ex.sets.length + 1,
        targetReps: lastSet?.targetReps || '10',
        targetWeightKg: lastSet?.actualWeightKg || 0,
        actualReps: lastSet?.actualReps || 10,
        actualWeightKg: lastSet?.actualWeightKg || 0,
        completed: false
      };
      ex.sets = [...ex.sets, newSet];
      next[exIdx] = ex;
      return next;
    });
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
  };

  const handleSaveWorkout = () => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    
    // Calculate total volume
    let totalVol = 0;
    const executedItems = sessionExercises.map(ex => {
      return {
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        sets: ex.sets.map(s => {
          if (s.completed) {
            totalVol += (s.actualReps * s.actualWeightKg);
          }
          return {
            setNumber: s.setNumber,
            reps: s.actualReps,
            weightKg: s.actualWeightKg,
            completed: s.completed
          };
        }),
        notes: ex.notes
      };
    });

    const newLog: ExecutedWorkoutLog = {
      id: `log_${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      programId: programId,
      sessionId: session.id,
      sessionName: session.name,
      date: dateStr,
      durationMinutes: Math.max(1, Math.round(elapsedSeconds / 60)),
      totalVolumeKg: totalVol,
      feeling: 'bien',
      painReported: painReport.trim().length > 0 ? painReport : undefined,
      exercises: executedItems
    };

    addWorkoutLog(newLog);

    // Check if any personal records were surpassed
    sessionExercises.forEach(ex => {
      const maxWeight = Math.max(...ex.sets.filter(s => s.completed).map(s => s.actualWeightKg), 0);
      if (maxWeight > 0) {
        const prItem: PersonalRecord = {
          id: `pr_${Date.now()}_${ex.exerciseId}`,
          userId: currentUser.id,
          exerciseId: ex.exerciseId,
          exerciseName: ex.exerciseName,
          maxWeightKg: maxWeight,
          reps: 1,
          date: dateStr
        };
        addPersonalRecord(prItem);
      }
    });

    if (painReport.trim().length > 0) {
      reportPainAlert(currentUser.id, painReport);
    }

    setIsCompleted(true);
  };

  if (isCompleted) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center space-y-6 animate-in zoom-in-95 duration-300">
        <div className="w-20 h-20 rounded-3xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mx-auto flex items-center justify-center shadow-xl shadow-emerald-500/10">
          <Trophy className="w-10 h-10" />
        </div>
        <h2 className="text-3xl font-black text-white">Séance validée !</h2>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-left space-y-3">
          <div className="flex justify-between items-center text-sm">
            <span className="text-zinc-400">Séance</span>
            <span className="text-white font-bold">{session.name}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-zinc-400">Durée de l'entraînement</span>
            <span className="text-emerald-400 font-bold">{formatTime(elapsedSeconds)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-zinc-400">Exercices effectués</span>
            <span className="text-white font-bold">{sessionExercises.length} exercices</span>
          </div>
        </div>
        <button
          onClick={onFinish}
          className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-base transition-all shadow-lg shadow-emerald-600/30"
        >
          Retour à mes entraînements
        </button>
      </div>
    );
  }

  const currentExercise = sessionExercises[activeExIndex];

  return (
    <div className="max-w-3xl mx-auto pb-24 font-sans">
      
      {/* TOP HEADER */}
      <div className="sticky top-0 bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-800/80 px-4 py-3 z-20 flex items-center justify-between">
        <button 
          onClick={onCancel}
          className="p-2 text-zinc-400 hover:text-white rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quitter</span>
        </button>

        <div className="text-center">
          <h3 className="text-sm font-bold text-white leading-none">{session.name}</h3>
          <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-400 font-mono font-bold mt-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(elapsedSeconds)}</span>
          </div>
        </div>

        <button
          onClick={() => setShowPainModal(true)}
          className={`p-2 rounded-lg border text-xs font-bold flex items-center gap-1 transition-all ${painReport ? 'bg-amber-500/20 text-amber-300 border-amber-500/50' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-amber-400'}`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Douleur</span>
        </button>
      </div>

      {/* REST TIMER BANNER */}
      {isResting && restSeconds !== null && (
        <div className="bg-emerald-500/15 border-b border-emerald-500/30 px-4 py-2.5 flex items-center justify-between text-emerald-300 animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2 text-xs font-bold">
            <RotateCcw className="w-4 h-4 animate-spin text-emerald-400" />
            <span>Temps de repos :</span>
            <span className="text-lg font-black font-mono text-emerald-400">{formatTime(restSeconds)}</span>
          </div>
          <button
            onClick={() => setIsResting(false)}
            className="text-xs px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 rounded-md font-bold text-emerald-200 transition-colors"
          >
            Passer
          </button>
        </div>
      )}

      {/* EXERCISE PILLS TABS */}
      <div className="flex gap-2 overflow-x-auto p-4 scrollbar-none">
        {sessionExercises.map((ex, idx) => {
          const completedSets = ex.sets.filter(s => s.completed).length;
          const isAllDone = completedSets === ex.sets.length && ex.sets.length > 0;
          return (
            <button
              key={ex.exerciseId + idx}
              onClick={() => setActiveExIndex(idx)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 border ${activeExIndex === idx ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-sm' : isAllDone ? 'bg-zinc-900/80 border-emerald-500/40 text-emerald-400' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
            >
              <span>{idx + 1}. {ex.exerciseName}</span>
              {isAllDone ? (
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
              ) : (
                <span className="text-[10px] text-zinc-500 font-mono">({completedSets}/{ex.sets.length})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* ACTIVE EXERCISE VIEW */}
      {currentExercise && (
        <div className="px-4 space-y-5">
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-5 space-y-4">
            
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                  Exercice {activeExIndex + 1} sur {sessionExercises.length}
                </span>
                <h2 className="text-2xl font-black text-white">{currentExercise.exerciseName}</h2>
                <p className="text-xs text-zinc-400 mt-0.5">Repos recommandé : {currentExercise.targetRestSeconds}s entre chaque série</p>
              </div>

              <button
                onClick={() => startRestTimer(currentExercise.targetRestSeconds)}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold rounded-xl border border-zinc-700 flex items-center gap-1.5 transition-colors"
              >
                <Clock className="w-3.5 h-3.5 text-emerald-400" />
                <span>Chrono {currentExercise.targetRestSeconds}s</span>
              </button>
            </div>

            {/* SETS TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400">
                    <th className="pb-2 font-bold w-12 text-center">Série</th>
                    <th className="pb-2 font-bold text-center">Objectif</th>
                    <th className="pb-2 font-bold text-center">Charge (kg)</th>
                    <th className="pb-2 font-bold text-center">Reps</th>
                    <th className="pb-2 font-bold text-center w-16">Fait</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/50">
                  {currentExercise.sets.map((set, sIdx) => (
                    <tr key={sIdx} className={`transition-colors ${set.completed ? 'bg-emerald-500/5' : ''}`}>
                      <td className="py-3 text-center font-bold text-zinc-300">
                        #{set.setNumber}
                      </td>
                      <td className="py-3 text-center text-zinc-400">
                        {set.targetReps} reps {set.targetWeightKg ? `@ ${set.targetWeightKg}kg` : ''}
                      </td>
                      <td className="py-3 text-center px-2">
                        <input
                          type="number"
                          step="0.5"
                          value={set.actualWeightKg}
                          onChange={e => updateSetValues(activeExIndex, sIdx, 'actualWeightKg', parseFloat(e.target.value) || 0)}
                          className="w-16 bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg py-1.5 px-2 text-center font-bold text-white text-xs"
                        />
                      </td>
                      <td className="py-3 text-center px-2">
                        <input
                          type="number"
                          value={set.actualReps}
                          onChange={e => updateSetValues(activeExIndex, sIdx, 'actualReps', parseInt(e.target.value) || 0)}
                          className="w-14 bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg py-1.5 px-2 text-center font-bold text-white text-xs"
                        />
                      </td>
                      <td className="py-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSetComplete(activeExIndex, sIdx)}
                          className={`w-8 h-8 rounded-xl inline-flex items-center justify-center transition-all ${set.completed ? 'bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/30' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-500 border border-zinc-700'}`}
                        >
                          <Check className={`w-4 h-4 stroke-[3] ${set.completed ? 'opacity-100' : 'opacity-40'}`} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                type="button"
                onClick={() => addSetToExercise(activeExIndex)}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter une série</span>
              </button>

              <div className="flex gap-2">
                {activeExIndex > 0 && (
                  <button
                    onClick={() => setActiveExIndex(activeExIndex - 1)}
                    className="px-3 py-1.5 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-bold hover:bg-zinc-700"
                  >
                    Précédent
                  </button>
                )}
                {activeExIndex < sessionExercises.length - 1 && (
                  <button
                    onClick={() => setActiveExIndex(activeExIndex + 1)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
                  >
                    Suivant →
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* FINISH WORKOUT BUTTON (FIXED BOTTOM) */}
      <div className="fixed bottom-0 inset-x-0 bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-800 p-4 z-30">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
          <div className="text-xs text-zinc-400">
            <span className="font-bold text-white block">
              {sessionExercises.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0)} séries validées
            </span>
            <span>sur {sessionExercises.reduce((acc, ex) => acc + ex.sets.length, 0)} totales</span>
          </div>

          <button
            onClick={handleSaveWorkout}
            className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all shadow-lg shadow-emerald-600/30 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Terminer la séance</span>
          </button>
        </div>
      </div>

      {/* PAIN ALERT MODAL */}
      {showPainModal && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-amber-500/50 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <AlertTriangle className="w-6 h-6 flex-shrink-0" />
              <h3 className="text-lg font-bold text-white">Signaler une douleur / gêne</h3>
            </div>
            <p className="text-xs text-zinc-300">
              Indiquez la zone douloureuse (épaule, bas du dos, genou...) et sur quel mouvement elle s'est déclenchée. Votre coach recevra immédiatement l'alerte pour adapter votre programme.
            </p>
            <textarea
              rows={3}
              value={painReport}
              onChange={e => setPainReport(e.target.value)}
              placeholder="Ex: Douleur vive à l’épaule droite lors de la 2ème série de développé haltères..."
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
                onClick={() => setShowPainModal(false)}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold"
              >
                Enregistrer le signalement
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
