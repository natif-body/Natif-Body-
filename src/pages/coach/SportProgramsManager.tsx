import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { ExerciseItem, WorkoutProgram, WorkoutSession, WorkoutExercise } from '../../types';
import { getProgramSessions } from '../../data/sportsData';
import { 
  Dumbbell, Plus, Search, Filter, Edit3, Trash2, 
  Check, Users, Calendar, AlertTriangle, ChevronRight, Play, Eye
} from 'lucide-react';

export const SportProgramsManager: React.FC = () => {
  const { 
    exercises, 
    workoutPrograms, 
    users, 
    workoutLogs, 
    addExercise, 
    deleteExercise, 
    addWorkoutProgram, 
    updateWorkoutProgram, 
    deleteWorkoutProgram,
    assignProgramToUser,
    clearPainAlert
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'programs' | 'exercises' | 'member_logs'>('programs');

  // Exercise library state
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<string>('all');
  const [showAddExerciseModal, setShowAddExerciseModal] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExMuscle, setNewExMuscle] = useState<ExerciseItem['targetMuscle']>('Pectoraux');
  const [newExEquip, setNewExEquip] = useState<ExerciseItem['equipment']>('Haltères');
  const [newExInstructions, setNewExInstructions] = useState('');

  // Program builder state
  const [showAddProgramModal, setShowAddProgramModal] = useState(false);
  const [newProgTitle, setNewProgTitle] = useState('');
  const [newProgDesc, setNewProgDesc] = useState('');
  const [newProgLevel, setNewProgLevel] = useState<WorkoutProgram['level']>('Débutant');
  const [newProgFreq, setNewProgFreq] = useState<number>(3);

  // Selected program for details
  const [selectedProgram, setSelectedProgram] = useState<WorkoutProgram | null>(workoutPrograms[0] || null);

  const muscleGroups = ['all', 'Pectoraux', 'Dos', 'Jambes', 'Épaules', 'Bras', 'Abdominaux', 'Cardio'];

  const filteredExercises = exercises.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(exerciseSearch.toLowerCase());
    const matchMuscle = muscleFilter === 'all' || e.targetMuscle === muscleFilter;
    return matchSearch && matchMuscle;
  });

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;

    const newEx: ExerciseItem = {
      id: `ex_${Date.now()}`,
      name: newExName.trim(),
      targetMuscle: newExMuscle,
      equipment: newExEquip,
      instructions: newExInstructions.trim()
    };

    addExercise(newEx);
    setNewExName('');
    setNewExInstructions('');
    setShowAddExerciseModal(false);
  };

  const handleCreateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProgTitle.trim()) return;

    const newProg: WorkoutProgram = {
      id: `prog_${Date.now()}`,
      title: newProgTitle.trim(),
      description: newProgDesc.trim(),
      level: newProgLevel,
      frequencyHebdo: newProgFreq,
      assignedUserIds: [],
      sessions: [
        {
          id: `sess_1_${Date.now()}`,
          name: 'Séance A - Haut du corps',
          focus: 'Pectoraux, Dos, Épaules',
          estimatedDurationMinutes: 50,
          exercises: [
            { exerciseId: 'ex_dev_couche', exerciseName: 'Développé couché barre', sets: 4, reps: '8-10', restSeconds: 90 },
            { exerciseId: 'ex_tirage_poitrine', exerciseName: 'Tirage vertical poitrine', sets: 4, reps: '10-12', restSeconds: 90 },
            { exerciseId: 'ex_dev_halteres', exerciseName: 'Développé militaire haltères', sets: 3, reps: '10', restSeconds: 60 }
          ]
        },
        {
          id: `sess_2_${Date.now()}`,
          name: 'Séance B - Bas du corps & Gainage',
          focus: 'Quadriceps, Ischios, Abdos',
          estimatedDurationMinutes: 50,
          exercises: [
            { exerciseId: 'ex_presse', exerciseName: 'Presse à cuisses 45°', sets: 4, reps: '10-12', restSeconds: 90 },
            { exerciseId: 'ex_leg_curl', exerciseName: 'Leg curl allongé', sets: 3, reps: '12', restSeconds: 60 },
            { exerciseId: 'ex_planche', exerciseName: 'Gainage planche statique', sets: 4, reps: '45s', restSeconds: 60 }
          ]
        }
      ]
    };

    addWorkoutProgram(newProg);
    setSelectedProgram(newProg);
    setNewProgTitle('');
    setNewProgDesc('');
    setShowAddProgramModal(false);
  };

  const membersWithPain = users.filter(u => u.painAlert);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 font-sans">
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight">Coaching Sportif & Programmes</h1>
          <p className="text-zinc-400 text-sm">Gestion des programmes d'entraînement, bibliothèque d'exercices et suivi des séances</p>
        </div>

        {/* TABS SWITCHER */}
        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-1">
          <button
            onClick={() => setActiveTab('programs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'programs' ? 'bg-emerald-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Programmes d'entraînement
          </button>
          <button
            onClick={() => setActiveTab('exercises')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'exercises' ? 'bg-emerald-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Bibliothèque d'exercices
          </button>
          <button
            onClick={() => setActiveTab('member_logs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'member_logs' ? 'bg-emerald-600 text-white shadow-md' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <span>Séances & Alertes</span>
            {membersWithPain.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>
        </div>
      </div>

      {/* TAB 1: PROGRAMS */}
      {activeTab === 'programs' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">Programmes actifs ({workoutPrograms.length})</h2>
            <button
              onClick={() => setShowAddProgramModal(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>Créer un programme</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* PROGRAMS LIST */}
            <div className="space-y-3">
              {workoutPrograms.map(prog => {
                const isSelected = selectedProgram?.id === prog.id;
                const assignedUsers = users.filter(u => u.assignedProgramId === prog.id);

                return (
                  <div
                    key={prog.id}
                    onClick={() => setSelectedProgram(prog)}
                    className={`p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                      isSelected 
                        ? 'border-emerald-500 bg-zinc-900/90 shadow-lg shadow-emerald-500/5' 
                        : 'border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                        {prog.level || 'Tous niveaux'} • {prog.frequencyHebdo || 3}x / sem
                      </span>
                      <span className="text-[10px] font-bold text-zinc-400 bg-zinc-800 px-2 py-0.5 rounded-md">
                        {getProgramSessions(prog).length} séances
                      </span>
                    </div>

                    <h3 className="text-base font-black text-white">{prog.title}</h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 mt-1">{prog.description}</p>

                    <div className="mt-3 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                      <span>{assignedUsers.length} adhérent{assignedUsers.length > 1 ? 's' : ''} assigné{assignedUsers.length > 1 ? 's' : ''}</span>
                      <ChevronRight className="w-4 h-4 text-zinc-500" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* SELECTED PROGRAM DETAIL */}
            {selectedProgram && (
              <div className="lg:col-span-2 bg-zinc-900/70 border border-zinc-800 rounded-3xl p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-4">
                  <div>
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                      Détail du programme • {selectedProgram.level}
                    </span>
                    <h3 className="text-2xl font-black text-white">{selectedProgram.title}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5">{selectedProgram.description}</p>
                  </div>

                  {/* Assign to member picker */}
                  <div className="flex items-center gap-2">
                    <select
                      onChange={e => {
                        if (e.target.value) {
                          assignProgramToUser(selectedProgram.id, e.target.value);
                        }
                      }}
                      className="bg-zinc-950 border border-zinc-700 text-xs text-zinc-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="">+ Assigner à un adhérent...</option>
                      {users.filter(u => u.role === 'client').map(client => (
                        <option key={client.id} value={client.id}>
                          {client.name} {client.assignedProgramId === selectedProgram.id ? '✓' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* SESSIONS IN PROGRAM */}
                <div className="space-y-4">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">Séances composant ce programme</h4>
                  
                  <div className="space-y-4">
                    {getProgramSessions(selectedProgram).length === 0 ? (
                      <div className="p-4 bg-zinc-950/80 border border-zinc-800/80 rounded-2xl text-center text-xs text-zinc-500">
                        Aucune séance configurée pour ce programme.
                      </div>
                    ) : (
                      getProgramSessions(selectedProgram).map((sess, sIdx) => {
                        const sessExercises = Array.isArray(sess.exercises) ? sess.exercises : [];
                        return (
                          <div key={sess.id || `sess_${sIdx}`} className="bg-zinc-950/80 border border-zinc-800/80 rounded-2xl p-4 space-y-3">
                            <div className="flex justify-between items-center">
                              <div>
                                <span className="text-xs font-bold text-emerald-400 block">{sess.name || sess.title}</span>
                                <span className="text-xs text-zinc-400">{sess.focus || sess.description} • ~{sess.estimatedDurationMinutes || sess.estimatedDurationMin || 45} min</span>
                              </div>
                              <span className="text-xs font-mono font-bold text-zinc-500">{sessExercises.length} exercices</span>
                            </div>

                            {/* Exercises table */}
                            {sessExercises.length > 0 && (
                              <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                  <thead>
                                    <tr className="border-b border-zinc-800/80 text-zinc-500">
                                      <th className="pb-1.5 font-semibold">Exercice</th>
                                      <th className="pb-1.5 font-semibold text-center">Séries</th>
                                      <th className="pb-1.5 font-semibold text-center">Reps</th>
                                      <th className="pb-1.5 font-semibold text-center">Repos</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-zinc-800/40">
                                    {sessExercises.map((ex, eIdx) => {
                                      const setsCount = typeof ex.sets === 'number' ? ex.sets : (Array.isArray(ex.sets) ? ex.sets.length : 3);
                                      const repsCount = typeof ex.reps === 'string' ? ex.reps : (ex.reps ? String(ex.reps) : (Array.isArray(ex.sets) && ex.sets[0]?.targetReps ? String(ex.sets[0].targetReps) : '10'));
                                      const restSec = ex.restSeconds || ex.targetRestSeconds || 90;
                                      return (
                                        <tr key={eIdx}>
                                          <td className="py-2 text-zinc-200 font-medium">{ex.exerciseName || `Exercice ${eIdx + 1}`}</td>
                                          <td className="py-2 text-center text-zinc-400">{setsCount}</td>
                                          <td className="py-2 text-center text-emerald-400 font-semibold">{repsCount}</td>
                                          <td className="py-2 text-center text-zinc-400">{restSec}s</td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* ASSIGNED MEMBERS LIST */}
                <div className="border-t border-zinc-800 pt-4">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Adhérents suivant ce programme :</h4>
                  <div className="flex flex-wrap gap-2">
                    {users.filter(u => u.assignedProgramId === selectedProgram.id).length === 0 ? (
                      <span className="text-xs text-zinc-500 italic">Aucun adhérent n'est assigné pour l'instant.</span>
                    ) : (
                      users.filter(u => u.assignedProgramId === selectedProgram.id).map(u => (
                        <span key={u.id} className="px-3 py-1 bg-zinc-800 rounded-lg text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {u.painAlert && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
                        </span>
                      ))
                    )}
                  </div>
                </div>

              </div>
            )}

          </div>
        </div>
      )}

      {/* TAB 2: EXERCISES LIBRARY */}
      {activeTab === 'exercises' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={exerciseSearch}
                  onChange={e => setExerciseSearch(e.target.value)}
                  placeholder="Rechercher un exercice..."
                  className="bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 w-60"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto">
                {muscleGroups.map(group => (
                  <button
                    key={group}
                    onClick={() => setMuscleFilter(group)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                      muscleFilter === group ? 'bg-emerald-600 text-white' : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                    }`}
                  >
                    {group === 'all' ? 'Tous' : group}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowAddExerciseModal(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md shadow-emerald-600/20 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter un exercice</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises.map(ex => (
              <div key={ex.id} className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      {ex.targetMuscle}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-medium">
                      {ex.equipment}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">{ex.name}</h3>
                  {ex.instructions && (
                    <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{ex.instructions}</p>
                  )}
                </div>

                <div className="pt-2 border-t border-zinc-800/60 flex justify-between items-center text-xs text-zinc-500">
                  <span>ID: {ex.id}</span>
                  <button
                    onClick={() => deleteExercise(ex.id)}
                    className="text-zinc-500 hover:text-red-400 p-1"
                    title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MEMBER LOGS & PAIN ALERTS */}
      {activeTab === 'member_logs' && (
        <div className="space-y-6">
          
          {/* PAIN ALERTS SECTION */}
          {membersWithPain.length > 0 && (
            <div className="bg-amber-500/10 border-2 border-amber-500/40 rounded-3xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-amber-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-lg font-bold text-white">Alertes Douleurs / Contraintes signalées par les adhérents</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {membersWithPain.map(member => (
                  <div key={member.id} className="bg-zinc-900/90 border border-amber-500/30 rounded-2xl p-4 flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="text-sm font-bold text-white block">{member.name}</span>
                      <p className="text-xs text-amber-300 font-medium">{member.painAlert}</p>
                      <span className="text-[11px] text-zinc-400">Tél : {member.phone || 'Non renseigné'}</span>
                    </div>
                    <button
                      onClick={() => clearPainAlert(member.id)}
                      className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold rounded-lg transition-colors"
                    >
                      Résolu
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ALL WORKOUT LOGS */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Dernières séances effectuées par les membres</h3>
            
            {workoutLogs.length === 0 ? (
              <p className="text-xs text-zinc-500 italic py-6 text-center">
                Aucune séance enregistrée pour le moment par les adhérents.
              </p>
            ) : (
              <div className="space-y-3">
                {workoutLogs.map(log => (
                  <div key={log.id} className="bg-zinc-950 border border-zinc-800/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{log.userName}</span>
                        <span className="text-xs text-emerald-400 font-semibold">• {log.sessionName}</span>
                      </div>
                      <span className="text-xs text-zinc-400">Date : {log.date} • Durée : {log.durationMinutes} min</span>
                      {log.painReported && (
                        <p className="text-xs text-amber-300 font-medium mt-1">
                          ⚠️ Douleur signalée : {log.painReported}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-black text-emerald-400 block">{log.totalVolumeKg} kg soulevés</span>
                      <span className="text-[11px] text-zinc-500">{log.exercises.length} exercices réalisés</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* CREATE EXERCISE MODAL */}
      {showAddExerciseModal && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Ajouter un exercice à la bibliothèque</h3>
            
            <form onSubmit={handleCreateExercise} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase block mb-1">Nom de l'exercice</label>
                <input
                  type="text"
                  required
                  value={newExName}
                  onChange={e => setNewExName(e.target.value)}
                  placeholder="Ex: Développé couché haltères"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-zinc-300 uppercase block mb-1">Groupe musculaire</label>
                  <select
                    value={newExMuscle}
                    onChange={e => setNewExMuscle(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    {muscleGroups.filter(g => g !== 'all').map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-300 uppercase block mb-1">Matériel</label>
                  <select
                    value={newExEquip}
                    onChange={e => setNewExEquip(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    {['Barre', 'Haltères', 'Machine', 'Poulie', 'Poids du corps'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase block mb-1">Consignes d'exécution / Posture</label>
                <textarea
                  rows={3}
                  value={newExInstructions}
                  onChange={e => setNewExInstructions(e.target.value)}
                  placeholder="Ex: Coudes à 45°, omoplates resserrées, inspiration à la descente..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddExerciseModal(false)}
                  className="px-4 py-2 bg-zinc-800 text-zinc-300 text-xs font-bold rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl"
                >
                  Enregistrer l'exercice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE PROGRAM MODAL */}
      {showAddProgramModal && (
        <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Nouveau programme sportif</h3>
            
            <form onSubmit={handleCreateProgram} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase block mb-1">Titre du programme</label>
                <input
                  type="text"
                  required
                  value={newProgTitle}
                  onChange={e => setNewProgTitle(e.target.value)}
                  placeholder="Ex: Renforcement Postural & Dos"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300 uppercase block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={newProgDesc}
                  onChange={e => setNewProgDesc(e.target.value)}
                  placeholder="Objectif du programme et public cible..."
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-zinc-300 uppercase block mb-1">Niveau</label>
                  <select
                    value={newProgLevel}
                    onChange={e => setNewProgLevel(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Débutant">Débutant</option>
                    <option value="Intermédiaire">Intermédiaire</option>
                    <option value="Avancé">Avancé</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-300 uppercase block mb-1">Séances / sem</label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={newProgFreq}
                    onChange={e => setNewProgFreq(parseInt(e.target.value) || 3)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProgramModal(false)}
                  className="px-4 py-2 bg-zinc-800 text-zinc-300 text-xs font-bold rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl"
                >
                  Créer le programme
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
