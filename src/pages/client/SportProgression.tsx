import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { 
  Trophy, TrendingUp, Calendar, Dumbbell, 
  CheckCircle2, Clock, ChevronDown, ChevronUp, Filter, Plus
} from 'lucide-react';

export const SportProgression: React.FC = () => {
  const { currentUser, workoutLogs, personalRecords, exercises } = useAppContext();
  const userLogs = workoutLogs.filter(l => l.userId === currentUser.id);
  const userRecords = personalRecords.filter(r => r.userId === currentUser.id);

  const [expandedLogId, setExpandedLogId] = useState<string | null>(userLogs[0]?.id || null);
  const [selectedExerciseFilter, setSelectedExerciseFilter] = useState<string>('all');

  // Compute metrics
  const totalWorkouts = userLogs.length;
  const totalVolumeLifted = userLogs.reduce((acc, l) => acc + (l.totalVolumeKg || 0), 0);
  const totalMinutes = userLogs.reduce((acc, l) => acc + (l.durationMinutes || 0), 0);

  const filteredLogs = selectedExerciseFilter === 'all' 
    ? userLogs 
    : userLogs.filter(l => l.exercises.some(e => e.exerciseId === selectedExerciseFilter));

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-8 font-sans">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Progression & Records</h1>
          <p className="text-zinc-400 text-sm">Suivez l’évolution de vos performances, charges maximales et volume d’entraînement</p>
        </div>
      </div>

      {/* KPI STATS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">Séances complétées</span>
            <span className="text-2xl font-black text-white">{totalWorkouts}</span>
          </div>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">Volume total soulevé</span>
            <span className="text-2xl font-black text-white">{totalVolumeLifted.toLocaleString()} kg</span>
          </div>
        </div>

        <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider block">Temps d'entraînement</span>
            <span className="text-2xl font-black text-white">{totalMinutes} min</span>
          </div>
        </div>
      </div>

      {/* PERSONAL RECORDS GRID */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Records Personnels (Max Charges)</h2>
              <p className="text-xs text-zinc-400">Meilleure performance enregistrée par exercice</p>
            </div>
          </div>
        </div>

        {userRecords.length === 0 ? (
          <p className="text-xs text-zinc-500 italic py-6 text-center">
            Aucun record enregistré pour l’instant. Vos charges maximales s’actualisent à la fin de chaque séance !
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {userRecords.map(record => (
              <div key={record.id} className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-4 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-zinc-300 block">{record.exerciseName}</span>
                  <span className="text-[10px] text-zinc-500">{record.date}</span>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-emerald-400">{record.maxWeightKg}</span>
                  <span className="text-xs font-bold text-zinc-400 ml-1">kg</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* WORKOUT LOGS HISTORY WITH DRILLDOWN */}
      <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Historique détaillé des séances</h2>
            <p className="text-xs text-zinc-400">Consultez vos séries, charges et répétitions passées</p>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-zinc-400" />
            <select
              value={selectedExerciseFilter}
              onChange={e => setSelectedExerciseFilter(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">Tous les exercices</option>
              {exercises.map(ex => (
                <option key={ex.id} value={ex.id}>{ex.name}</option>
              ))}
            </select>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <p className="text-xs text-zinc-500 italic py-8 text-center">
            Aucun historique correspondant à ce filtre.
          </p>
        ) : (
          <div className="space-y-3">
            {filteredLogs.map(log => {
              const isExpanded = expandedLogId === log.id;
              return (
                <div key={log.id} className="bg-zinc-950 border border-zinc-800/80 rounded-2xl overflow-hidden transition-colors">
                  <button
                    onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                    className="w-full p-4 text-left flex items-center justify-between hover:bg-zinc-900/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs">
                        <Dumbbell className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{log.sessionName}</h4>
                        <span className="text-xs text-zinc-400">{log.date} • {log.durationMinutes} minutes</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <span className="text-xs font-bold text-emerald-400 block">{log.totalVolumeKg} kg volume</span>
                        <span className="text-[10px] text-zinc-500">{log.exercises.length} exercices</span>
                      </div>
                      <div className="w-7 h-7 rounded-lg bg-zinc-900 flex items-center justify-center text-zinc-400">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="p-4 pt-0 border-t border-zinc-800/60 mt-2 space-y-3 animate-in fade-in duration-200">
                      {log.painReported && (
                        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs text-amber-300">
                          <strong>Douleur signalée :</strong> {log.painReported}
                        </div>
                      )}

                      <div className="space-y-2">
                        {log.exercises.map((ex, eIdx) => (
                          <div key={eIdx} className="bg-zinc-900/50 rounded-xl p-3 text-xs space-y-1.5">
                            <div className="flex justify-between font-bold text-zinc-200">
                              <span>{ex.exerciseName}</span>
                              <span className="text-zinc-400">{ex.sets.length} séries</span>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-1">
                              {ex.sets.map((s, sIdx) => (
                                <span 
                                  key={sIdx} 
                                  className={`px-2 py-1 rounded-md text-[11px] font-mono ${s.completed ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'bg-zinc-800 text-zinc-400'}`}
                                >
                                  S{s.setNumber}: {s.weightKg}kg × {s.reps}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
