import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { 
  Search, 
  User as UserIcon, 
  X, 
  Target, 
  TrendingDown, 
  Activity, 
  Clock, 
  CheckCircle2, 
  Trash2, 
  Utensils, 
  Dumbbell, 
  AlertTriangle,
  Apple,
  KeyRound
} from 'lucide-react';
import { User } from '../../types';

interface Props {
  onSelectClient?: (client: User) => void;
}

export const ClientList: React.FC<Props> = ({ onSelectClient }) => {
  const { 
    users, 
    deleteUser, 
    removeUserNatifFood, 
    activateUserNatifFood, 
    removeUserNatifTraining, 
    activateUserNatifTraining 
  } = useAppContext();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'training' | 'food' | 'alerts'>('all');
  const [clientToManage, setClientToManage] = useState<User | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const allClients = users.filter(u => u.role === 'client' || u.role === 'autonomous');
  const clients = allClients.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;
    const isFoodActive = u.hasNatifFood !== false && u.hasNutriCoaching !== false;
    const isTrainingActive = u.hasNatifTraining !== false && u.hasNatifBody !== false;
    if (filterMode === 'training') return isTrainingActive;
    if (filterMode === 'food') return isFoodActive;
    if (filterMode === 'alerts') {
      const sportPending =
        u.sportQuestionnaireStatus === 'envoye' ||
        (u.sportProgramStatus === 'a_preparer' &&
          u.sportQuestionnaireStatus !== 'a_completer' &&
          u.sportQuestionnaireStatus !== 'en_cours');
      const foodPending =
        u.nutritionQuestionnaireStatus === 'envoye' ||
        u.nutritionQuestionnaireStatus === 'en_validation' ||
        (u.status === 'pending' && Boolean(u.settings?.baseKcal));
      return sportPending || foodPending || Boolean(u.painAlert);
    }
    return true;
  });

  const handleValidate = (e: React.MouseEvent, client: User) => {
    e.stopPropagation();
    onSelectClient?.(client);
  };

  const handleDeleteClientCompletely = () => {
    if (!clientToManage) return;
    const name = clientToManage.name;
    deleteUser(clientToManage.id);
    setClientToManage(null);
    showToast(`Le profil de ${name} a été supprimé définitivement.`);
  };

  const handleToggleNatifFood = () => {
    if (!clientToManage) return;
    const isFoodActive = clientToManage.hasNatifFood !== false && clientToManage.hasNutriCoaching !== false;
    if (isFoodActive) {
      removeUserNatifFood(clientToManage.id);
      showToast(`Module Natif Food désactivé et plan alimentaire réinitialisé pour ${clientToManage.name}.`);
    } else {
      activateUserNatifFood(clientToManage.id);
      showToast(`Module Natif Food réactivé pour ${clientToManage.name}.`);
    }
    setClientToManage(null);
  };

  const handleToggleNatifTraining = () => {
    if (!clientToManage) return;
    const isTrainingActive = clientToManage.hasNatifTraining !== false && clientToManage.hasNatifBody !== false;
    if (isTrainingActive) {
      removeUserNatifTraining(clientToManage.id);
      showToast(`Module Natif Training désactivé pour ${clientToManage.name}.`);
    } else {
      activateUserNatifTraining(clientToManage.id);
      showToast(`Module Natif Training réactivé pour ${clientToManage.name}.`);
    }
    setClientToManage(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-emerald-500 text-zinc-950 font-bold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-zinc-950 shrink-0" />
          <span className="text-sm">{toastMessage}</span>
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Adhérents du club</h2>
          <p className="text-zinc-400 mt-2 font-medium">
            Base unique Natif Body — gérez les profils, coordonnées et accès Natif Training & Natif Food ({allClients.length} membres).
          </p>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Rechercher un adhérent..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-zinc-950 border border-zinc-800 rounded-2xl text-sm font-medium text-zinc-300 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'all', label: `Tous (${allClients.length})` },
          { id: 'training', label: 'Natif Training' },
          { id: 'food', label: 'Natif Food' },
          { id: 'alerts', label: 'À valider & Alertes' }
        ].map(f => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterMode(f.id as any)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
              filterMode === f.id
                ? (f.id === 'training' ? 'bg-sky-500 text-zinc-950 border-sky-500' : 'bg-emerald-500 text-zinc-950 border-emerald-500')
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* GRID CLIENTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map(client => {
          const isFoodReadyToValidate =
            client.nutritionQuestionnaireStatus === 'envoye' ||
            client.nutritionQuestionnaireStatus === 'en_validation' ||
            (client.status === 'pending' && Boolean(client.settings?.baseKcal));
          const isSportReadyToValidate =
            client.sportQuestionnaireStatus === 'envoye' ||
            (client.sportProgramStatus === 'a_preparer' &&
              client.sportQuestionnaireStatus !== 'a_completer' &&
              client.sportQuestionnaireStatus !== 'en_cours');
          const isPending = isFoodReadyToValidate || isSportReadyToValidate;
          const isAwaitingMemberQuestionnaire =
            !isPending &&
            (client.sportQuestionnaireStatus === 'a_completer' ||
              client.sportQuestionnaireStatus === 'en_cours' ||
              client.nutritionQuestionnaireStatus === 'a_completer' ||
              client.nutritionQuestionnaireStatus === 'en_cours');
          const isFoodActive = client.hasNatifFood !== false && client.hasNutriCoaching !== false;
          const isTrainingActive = client.hasNatifTraining !== false && client.hasNatifBody !== false;
          
          return (
            <div 
              key={client.id} 
              className={`bg-zinc-900/40 rounded-3xl border shadow-sm relative overflow-hidden group transition-all flex flex-col cursor-pointer ${isPending ? 'border-amber-500/30 hover:border-amber-500/50' : 'border-zinc-800/60 hover:border-emerald-500/30'}`}
              onClick={() => onSelectClient?.(client)}
            >
              {/* Background Decoration */}
              <div className="absolute -right-4 -bottom-4 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                <UserIcon className={`w-48 h-48 ${isPending ? 'text-amber-500' : 'text-emerald-500'}`} />
              </div>
              <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110 ${isPending ? 'bg-amber-500/10' : 'bg-zinc-800/20'}`}></div>
              
              <div className="p-6 relative z-10 flex-1">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className={`text-xl font-bold transition-colors ${isPending ? 'text-zinc-100 group-hover:text-amber-400' : 'text-zinc-100 group-hover:text-emerald-400'}`}>
                        {client.name}
                      </h3>
                      {isPending && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                      )}
                      {client.painAlert && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/30">
                          Douleur
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center mt-2 gap-1.5">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 bg-zinc-950 px-2 py-1 rounded-md border border-zinc-800 flex items-center">
                        <Target className="w-3 h-3 mr-1" /> {client.objective === 'sèche' ? 'Sèche' : client.objective === 'maintien' ? 'Maintien' : 'Prise de masse'}
                      </span>
                      {client.settings?.baseKcal ? (
                        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-500/20">
                          {client.settings.baseKcal} kcal
                        </span>
                      ) : null}
                      {client.pin && (
                        <span className="text-[10px] font-mono font-bold text-zinc-300 bg-zinc-950 px-2 py-1 rounded-md border border-zinc-800 flex items-center gap-1">
                          <KeyRound className="w-2.5 h-2.5 text-emerald-400" />
                          PIN {client.pin}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bouton de gestion / suppression (sans window.confirm) */}
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setClientToManage(client);
                    }}
                    className="text-zinc-500 hover:text-red-400 hover:bg-red-400/10 p-2.5 rounded-xl transition-colors border border-transparent hover:border-red-500/30"
                    title="Gérer ou supprimer ce profil"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Badges d'état des 2 modules indépendants */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                    isSportReadyToValidate
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                      : isTrainingActive 
                        ? 'bg-sky-500/10 text-sky-400 border-sky-500/30' 
                        : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                  }`}>
                    <Dumbbell className="w-3 h-3" />
                    <span>Natif Training : {isSportReadyToValidate ? 'À valider' : isTrainingActive ? 'Actif' : 'Désactivé'}</span>
                  </span>

                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border ${
                    isFoodReadyToValidate
                      ? 'bg-amber-500/15 text-amber-400 border-amber-500/40'
                      : isFoodActive 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                        : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                  }`}>
                    <Apple className="w-3 h-3" />
                    <span>Natif Food : {isFoodReadyToValidate ? 'À valider' : isFoodActive ? 'Actif' : 'Désactivé'}</span>
                  </span>
                </div>

                {isPending ? (
                  <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl flex items-start gap-3">
                    <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-amber-500">
                        {isSportReadyToValidate && isFoodReadyToValidate
                          ? 'Natif Training & Natif Food à valider'
                          : isSportReadyToValidate
                            ? 'Programme Natif Training à valider'
                            : 'Plan Natif Food à valider'}
                      </p>
                      <p className="text-xs text-amber-400/70 mt-1 font-medium">
                        {isSportReadyToValidate && isFoodReadyToValidate
                          ? "Questionnaires sport & nutrition reçus — prêt pour validation coach."
                          : isSportReadyToValidate
                            ? "Questionnaire sportif rempli — choisissez et validez le programme."
                            : "Questionnaire nutritionnel rempli — prêt à être vérifié et validé."}
                      </p>
                    </div>
                  </div>
                ) : isAwaitingMemberQuestionnaire ? (
                  <div className="bg-sky-500/10 border border-sky-500/20 p-4 rounded-2xl flex items-start gap-3">
                    <Clock className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-sky-300">Première connexion en attente</p>
                      <p className="text-xs text-sky-200/70 mt-1 font-medium">
                        L'adhérent complétera ses questionnaires Natif Training &amp; Natif Food dès sa connexion.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 mb-2">
                    <div className="bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800/80">
                      <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1 flex items-center">
                        <TrendingDown className="w-3 h-3 mr-1 text-emerald-500" /> Var. 7J
                      </p>
                      <p className="text-lg font-black text-zinc-100">-0.4 <span className="text-xs font-medium text-zinc-500">kg</span></p>
                    </div>
                    
                    <div className="bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800/80">
                      <p className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold mb-1 flex items-center">
                        <Activity className="w-3 h-3 mr-1 text-blue-500" /> Adhérence
                      </p>
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-black text-zinc-100">92%</p>
                        <div className="w-12 bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '92%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-4 bg-zinc-950/50 border-t border-zinc-800/50 relative z-10 flex justify-end">
                {isPending ? (
                  <button 
                    onClick={(e) => handleValidate(e, client)}
                    className="w-full text-amber-950 font-bold text-sm bg-amber-500 hover:bg-amber-400 px-4 py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Vérifier et valider
                  </button>
                ) : (
                  <button 
                    onClick={() => onSelectClient?.(client)}
                    className="w-full text-zinc-50 font-bold text-sm bg-zinc-800 hover:bg-emerald-600 px-4 py-2.5 rounded-xl transition-colors flex items-center justify-center group-hover:bg-emerald-600"
                  >
                    Voir profil du membre
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {clients.length === 0 && (
          <div className="col-span-full py-12 text-center text-zinc-500 bg-zinc-900/40 rounded-3xl border border-zinc-800/60 border-dashed">
            Aucun membre trouvé.
          </div>
        )}
      </div>

      {/* MODAL IN-APP DE GESTION / SUPPRESSION (REMPLACE WINDOW.CONFIRM) */}
      {clientToManage && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setClientToManage(null)}
        >
          <div 
            className="bg-zinc-900 border border-zinc-800 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block mb-1">
                  Gestion des accès adhérent
                </span>
                <h3 className="text-2xl font-black text-white">
                  {clientToManage.name}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">{clientToManage.email}</p>
              </div>
              <button 
                onClick={() => setClientToManage(null)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl bg-zinc-800/60 hover:bg-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modules status */}
            <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 space-y-3">
              <span className="text-xs font-bold text-zinc-300 block uppercase tracking-wider">
                État des modules actuels :
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Utensils className="w-3.5 h-3.5 text-emerald-400" />
                    Natif Food
                  </span>
                  <span className={`font-bold ${clientToManage.hasNatifFood !== false && clientToManage.hasNutriCoaching !== false ? 'text-emerald-400' : 'text-red-400'}`}>
                    {clientToManage.hasNatifFood !== false && clientToManage.hasNutriCoaching !== false ? 'Actif' : 'Désactivé'}
                  </span>
                </div>

                <div className="p-3 bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-between">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-blue-400" />
                    Natif Training
                  </span>
                  <span className={`font-bold ${clientToManage.hasNatifTraining !== false && clientToManage.hasNatifBody !== false ? 'text-emerald-400' : 'text-red-400'}`}>
                    {clientToManage.hasNatifTraining !== false && clientToManage.hasNatifBody !== false ? 'Actif' : 'Désactivé'}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions list */}
            <div className="space-y-3">
              {/* Option 1: Supprimer / Basculer Nutrition (Natif Food) */}
              <button
                onClick={handleToggleNatifFood}
                className="w-full p-4 rounded-2xl bg-zinc-950 hover:bg-zinc-800/80 border border-zinc-800 hover:border-amber-500/40 text-left transition-all flex items-start gap-3 group"
              >
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0 mt-0.5">
                  <Utensils className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
                    {clientToManage.hasNatifFood !== false && clientToManage.hasNutriCoaching !== false 
                      ? 'Supprimer / Réinitialiser Natif Food (Nutrition)' 
                      : 'Activer le module Natif Food (Nutrition)'}
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {clientToManage.hasNatifFood !== false && clientToManage.hasNutriCoaching !== false 
                      ? 'Désactive la nutrition pour cet adhérent et efface son plan alimentaire actif.' 
                      : 'Active l’accès nutrition et permet de composer ou valider son plan alimentaire.'}
                  </p>
                </div>
              </button>

              {/* Option 2: Supprimer / Basculer Sport (Natif Training) */}
              <button
                onClick={handleToggleNatifTraining}
                className="w-full p-4 rounded-2xl bg-zinc-950 hover:bg-zinc-800/80 border border-zinc-800 hover:border-blue-500/40 text-left transition-all flex items-start gap-3 group"
              >
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0 mt-0.5">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                    {clientToManage.hasNatifTraining !== false && clientToManage.hasNatifBody !== false 
                      ? 'Supprimer / Désactiver Natif Training (Sport)' 
                      : 'Activer le module Natif Training (Sport)'}
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {clientToManage.hasNatifTraining !== false && clientToManage.hasNatifBody !== false 
                      ? 'Retire l’accès aux séances d’entraînement et programmes sportifs.' 
                      : 'Attribue un programme sportif et débloque le carnet d’entraînement.'}
                  </p>
                </div>
              </button>

              {/* Option 3: Supprimer Définitivement le Profil */}
              <button
                onClick={handleDeleteClientCompletely}
                className="w-full p-4 rounded-2xl bg-red-950/20 hover:bg-red-950/40 border border-red-500/30 hover:border-red-500/60 text-left transition-all flex items-start gap-3 group"
              >
                <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 shrink-0 mt-0.5">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold text-red-400 group-hover:text-red-300 transition-colors">
                    Supprimer définitivement tout le profil
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Efface complètement ce compte adhérent, ses données et ses historiques de la plateforme.
                  </p>
                </div>
              </button>
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setClientToManage(null)}
                className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold transition-all"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
