import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { User, WorkoutProgram } from '../../types';
import { 
  Users, Dumbbell, Trophy, AlertTriangle, Search, 
  Calendar, ChevronRight, MessageSquare, Check, ShieldCheck, Clock
} from 'lucide-react';

interface Props {
  onOpenChatWithMember?: (member: User) => void;
}

export const CoachSportMembers: React.FC<Props> = ({ onOpenChatWithMember }) => {
  const { 
    users, 
    workoutPrograms, 
    workoutLogs, 
    personalRecords, 
    assignProgramToUser,
    validateAndSendSportProgram,
    clearPainAlert 
  } = useAppContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMember, setSelectedMember] = useState<User | null>(null);
  const [chosenProgramId, setChosenProgramId] = useState<string>('');
  const [coachNotes, setCoachNotes] = useState<string>('');
  const [validationSuccess, setValidationSuccess] = useState<boolean>(false);

  const handleOpenMember = (member: User) => {
    setSelectedMember(member);
    setChosenProgramId(member.assignedProgramId || workoutPrograms[0]?.id || '');
    setCoachNotes(member.sportCoachNotes || '');
    setValidationSuccess(false);
  };

  const handleValidateAndSend = () => {
    if (!selectedMember) return;
    validateAndSendSportProgram(selectedMember.id, chosenProgramId, coachNotes);
    setValidationSuccess(true);
    setSelectedMember({
      ...selectedMember,
      assignedProgramId: chosenProgramId,
      sportProgramStatus: 'disponible',
      sportCoachNotes: coachNotes
    });
  };

  const members = users.filter(u => 
    u.role === 'client' && 
    (u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
     u.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getMemberProgram = (member: User): WorkoutProgram | undefined => {
    return workoutPrograms.find(p => p.id === member.assignedProgramId) || workoutPrograms[0];
  };

  const getMemberLogs = (memberId: string) => {
    return workoutLogs.filter(l => l.userId === memberId);
  };

  const getMemberRecords = (memberId: string) => {
    return personalRecords.filter(r => r.userId === memberId);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12 font-sans">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Natif Body • Suivi Sportif</span>
          </div>
          <h2 className="text-3xl font-black text-white tracking-tight">Adhérents du Club</h2>
          <p className="text-zinc-400 text-sm mt-1">Supervisez les entraînements, charges de travail et programmes de vos athlètes ({members.length} adhérents).</p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Rechercher un adhérent..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm font-medium text-zinc-300 focus:outline-none focus:border-emerald-500 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* MEMBERS LIST */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {members.map(member => {
          const prog = getMemberProgram(member);
          const logs = getMemberLogs(member.id);
          const records = getMemberRecords(member.id);
          const lastLog = logs[0];
          const hasPain = Boolean(member.painAlert);

          return (
            <div 
              key={member.id}
              className={`bg-zinc-900/60 border rounded-3xl p-6 transition-all duration-200 flex flex-col justify-between hover:shadow-xl ${
                hasPain 
                  ? 'border-amber-500/40 hover:border-amber-500/60 bg-amber-950/10' 
                  : 'border-zinc-800/80 hover:border-emerald-500/30'
              }`}
            >
              <div className="space-y-4">
                
                {/* TOP ROW: NAME & BADGE */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center font-black text-emerald-400 text-lg">
                      {member.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white">{member.name}</h3>
                      <span className="text-xs text-zinc-400 block">{member.email}</span>
                      {member.pin && (
                        <span className="text-[10px] font-mono text-zinc-500">PIN : {member.pin}</span>
                      )}
                    </div>
                  </div>

                  {hasPain ? (
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      Douleur
                    </span>
                  ) : member.sportProgramStatus === 'a_preparer' || member.sportQuestionnaireStatus === 'envoye' ? (
                    <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 animate-pulse">
                      <Clock className="w-3 h-3" />
                      À préparer
                    </span>
                  ) : member.sportProgramStatus === 'disponible' ? (
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      Disponible
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full bg-zinc-800 text-zinc-400 text-[10px] font-bold uppercase tracking-wider">
                      Actif
                    </span>
                  )}
                </div>

                {/* STATUS HIGHLIGHT FOR PENDING SPORT PROGRAM */}
                {(member.sportProgramStatus === 'a_preparer' || member.sportQuestionnaireStatus === 'envoye') && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs space-y-1">
                    <span className="font-bold text-amber-400 block flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Programme sportif à préparer
                    </span>
                    <p className="text-zinc-300 text-[11px]">
                      L'adhérent a validé son questionnaire sportif. Veuillez configurer et valider ses séances.
                    </p>
                  </div>
                )}

                {/* PAIN ALERT IF ANY */}
                {hasPain && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-xs space-y-1">
                    <span className="font-bold text-amber-400 block">Alerte douleur signalée :</span>
                    <p className="text-zinc-200">{member.painAlert}</p>
                    <button 
                      onClick={() => clearPainAlert(member.id)}
                      className="text-[11px] font-bold text-amber-400 hover:text-amber-300 hover:underline pt-1 block"
                    >
                      Marquer comme résolue
                    </button>
                  </div>
                )}

                {/* ASSIGNED PROGRAM SELECTOR */}
                <div className="space-y-1.5 pt-2 border-t border-zinc-800/80">
                  <label className="text-[10px] font-black uppercase tracking-wider text-zinc-500 block">
                    Programme d'entraînement actif
                  </label>
                  <select
                    value={member.assignedProgramId || workoutPrograms[0]?.id}
                    onChange={(e) => assignProgramToUser(e.target.value, member.id)}
                    className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 transition-colors"
                  >
                    {workoutPrograms.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.frequencyHebdo}x/sem • {p.level})
                      </option>
                    ))}
                  </select>
                </div>

                {/* QUICK STATS */}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800/60">
                    <span className="text-[10px] text-zinc-500 font-bold uppercase block">Séances validées</span>
                    <span className="text-base font-black text-white">{logs.length}</span>
                  </div>
                  <div className="bg-zinc-950 p-3 rounded-2xl border border-zinc-800/60">
                    <span className="text-[10px] text-zinc-500 font-bold uppercase block">Records perso</span>
                    <span className="text-base font-black text-amber-400">{records.length} PRs</span>
                  </div>
                </div>

                {/* LAST LOG PREVIEW */}
                {lastLog ? (
                  <div className="text-xs text-zinc-400 bg-zinc-950/60 p-3 rounded-2xl border border-zinc-800/40">
                    <span className="text-[10px] text-zinc-500 font-bold uppercase block">Dernière séance :</span>
                    <span className="text-zinc-200 font-bold">{lastLog.sessionName}</span>
                    <div className="flex justify-between text-[11px] text-zinc-500 mt-1">
                      <span>{lastLog.date}</span>
                      <span className="text-emerald-400 font-bold">{lastLog.totalVolumeKg} kg</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-zinc-500 italic p-3 bg-zinc-950/40 rounded-2xl text-center">
                    Aucune séance enregistrée pour l'instant.
                  </div>
                )}

              </div>

              {/* ACTION BUTTONS */}
              <div className="pt-4 mt-4 border-t border-zinc-800/60 flex items-center gap-2">
                <button
                  onClick={() => handleOpenMember(member)}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 ${
                    member.sportProgramStatus === 'a_preparer' || member.sportQuestionnaireStatus === 'envoye'
                      ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950 shadow-md shadow-amber-500/20'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{member.sportProgramStatus === 'a_preparer' || member.sportQuestionnaireStatus === 'envoye' ? 'Préparer le programme' : 'Détail Sport'}</span>
                </button>

                {onOpenChatWithMember && (
                  <button
                    onClick={() => onOpenChatWithMember(member)}
                    className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                    title="Contacter l'athlète"
                  >
                    <MessageSquare className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MEMBER DETAIL & PROGRAM VALIDATION MODAL */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6">
            
            {/* MODAL HEADER */}
            <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-2xl font-black text-white">{selectedMember.name}</h3>
                  {selectedMember.sportProgramStatus === 'a_preparer' || selectedMember.sportQuestionnaireStatus === 'envoye' ? (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Programme à préparer
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Programme disponible
                    </span>
                  )}
                </div>
                <span className="text-xs text-zinc-400">{selectedMember.email}</span>
              </div>
              <button 
                onClick={() => setSelectedMember(null)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-900 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* CONFIRMATION ALERT ON SUCCESS */}
            {validationSuccess && (
              <div className="bg-emerald-500/15 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3 text-emerald-400 text-xs font-bold animate-in fade-in">
                <Check className="w-5 h-5 flex-shrink-0" />
                <span>Le programme sportif a été validé et envoyé à l'adhérent avec succès. Son espace sportif est débloqué !</span>
              </div>
            )}

            {/* 1. BILAN DE FORME INITIAL */}
            {selectedMember.bilanDeForme && (
              <div className="bg-zinc-900/80 p-5 rounded-2xl border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Bilan de Forme initial (récupéré)</span>
                  </h4>
                  <span className="text-[10px] text-zinc-500">Source : Bilan Natif Body</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Condition déclarée</span>
                    <span className="text-white font-bold">{selectedMember.bilanDeForme.conditionPhysique || 'Moyenne'}</span>
                  </div>
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Objectif prioritaire</span>
                    <span className="text-white font-bold">{selectedMember.bilanDeForme.objectifPrioritaire || 'Remise en forme'}</span>
                  </div>
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Fréquence souhaitée</span>
                    <span className="text-white font-bold">{selectedMember.bilanDeForme.frequenceHebdo || 3}x par semaine</span>
                  </div>
                </div>

                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80 text-xs">
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-1">Contraintes physiques initiales</span>
                  <span className="text-zinc-300">
                    {selectedMember.bilanDeForme.aucuneContrainte 
                      ? 'Aucune contrainte physique signalée' 
                      : (selectedMember.bilanDeForme.contraintesPhysiquesDetails || 'Signalées')}
                  </span>
                </div>
              </div>
            )}

            {/* 2. QUESTIONNAIRE SPORTIF COMPLÉMENTAIRE */}
            {selectedMember.sportQuestionnaire ? (
              <div className="bg-zinc-900/80 p-5 rounded-2xl border border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                    <Dumbbell className="w-4 h-4" />
                    <span>Questionnaire Sportif Complémentaire (rempli par l'adhérent)</span>
                  </h4>
                  <span className="text-[10px] text-zinc-500">Statut : {selectedMember.sportQuestionnaireStatus}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Durée de séance</span>
                    <span className="text-white font-bold">{selectedMember.sportQuestionnaire.dureeSeance}</span>
                  </div>
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Lieu d'entraînement</span>
                    <span className="text-white font-bold">{selectedMember.sportQuestionnaire.lieuEntrainement}</span>
                  </div>
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Jours privilégiés</span>
                    <span className="text-white font-bold">{selectedMember.sportQuestionnaire.joursPrivilegies?.join(', ') || 'Libre'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Expérience musculation</span>
                    <span className="text-white font-medium">{selectedMember.sportQuestionnaire.pratiqueMusculation}</span>
                  </div>
                  <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80">
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Matériel & Machines préférées</span>
                    <span className="text-white font-medium">{selectedMember.sportQuestionnaire.appareilsPreferes?.join(', ') || 'Tous'}</span>
                  </div>
                </div>

                {selectedMember.sportQuestionnaire.exercicesRefuses && (
                  <div className="bg-amber-950/20 p-3 rounded-xl border border-amber-500/30 text-xs">
                    <span className="text-amber-400 block text-[10px] uppercase font-bold mb-1">Exercices refusés ou douloureux</span>
                    <span className="text-amber-200 font-medium">{selectedMember.sportQuestionnaire.exercicesRefuses}</span>
                  </div>
                )}

                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80 text-xs">
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold mb-1">Confirmation de sécurité médicale</span>
                  <span className="text-zinc-300">
                    {selectedMember.sportQuestionnaire.contraintesExactes
                      ? '✅ Santé confirmée conforme au bilan initial'
                      : `⚠️ Attention - Nouvelles contraintes signalées : ${selectedMember.sportQuestionnaire.nouvellesContraintesDetails || 'Signalées'}`}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-zinc-900/40 p-4 rounded-2xl border border-zinc-800 text-xs text-zinc-400 italic">
                Questionnaire sportif complémentaire non encore soumis par le membre (statut : à compléter).
              </div>
            )}

            {/* 3. SÉLECTION ET VÉRIFICATION DU PROGRAMME SPORTIF */}
            <div className="bg-zinc-900/80 p-5 rounded-2xl border border-zinc-800 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Dumbbell className="w-4 h-4" />
                  <span>Attribuer & Vérifier le Programme Sportif</span>
                </h4>
                <span className="text-[11px] text-zinc-400 font-bold">
                  {workoutPrograms.find(p => p.id === chosenProgramId)?.sessions.length || 0} séances configurées
                </span>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-wider text-zinc-400 block mb-1.5">
                  Choisir le programme à associer :
                </label>
                <select
                  value={chosenProgramId}
                  onChange={(e) => setChosenProgramId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 hover:border-emerald-500 rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-emerald-500 transition-colors"
                >
                  {workoutPrograms.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.title} • {p.level} • {p.frequencyHebdo} séances/semaine
                    </option>
                  ))}
                </select>
              </div>

              {/* DÉTAIL DES SÉANCES ET EXERCICES DU PROGRAMME SÉLECTIONNÉ */}
              {(() => {
                const currentProg = workoutPrograms.find(p => p.id === chosenProgramId) || workoutPrograms[0];
                if (!currentProg) return null;

                return (
                  <div className="space-y-3 pt-2">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                      Séances et exercices inclus dans ce programme :
                    </span>
                    <div className="grid grid-cols-1 gap-3 max-h-56 overflow-y-auto pr-1">
                      {currentProg.sessions.map((sess, idx) => (
                        <div key={idx} className="bg-zinc-950 p-4 rounded-xl border border-zinc-800/90 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-white text-xs">
                              Séance {idx + 1} : {sess.title}
                            </span>
                            <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                              {sess.durationMinutes} min • {sess.targetMuscleGroup}
                            </span>
                          </div>
                          
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {sess.exercises.map((ex, eIdx) => (
                              <span 
                                key={eIdx}
                                className="text-[10px] px-2 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300"
                              >
                                <strong>{ex.name}</strong> ({ex.sets}x{ex.reps})
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* 4. NOTES INTERNES DU COACH */}
            <div className="bg-zinc-900/80 p-5 rounded-2xl border border-zinc-800 space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-zinc-300 block">
                Notes internes du coach (consignes particulières, adaptations machine) :
              </label>
              <textarea
                value={coachNotes}
                onChange={(e) => setCoachNotes(e.target.value)}
                placeholder="Ex : Attention à l'échauffement des épaules. Privilégier les machines guidées pour le dos au début..."
                rows={3}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* 5. BOUTON FINAL DE VALIDATION ET ENVOI */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-800">
              <button
                onClick={() => setSelectedMember(null)}
                className="w-full sm:w-auto px-5 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-bold rounded-xl transition-colors"
              >
                Fermer
              </button>

              <button
                onClick={handleValidateAndSend}
                className="w-full sm:w-auto px-7 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-sm rounded-xl transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 hover:scale-[1.01]"
              >
                <Check className="w-4 h-4 stroke-[3]" />
                <span>Valider et envoyer le programme</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
