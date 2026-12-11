import React, { useState, useMemo } from 'react';
import { useAppContext } from '../store/AppContext';
import { 
  Settings, Paintbrush, Database, Image as ImageIcon, 
  CheckCircle2, Activity, Calculator, Beaker, FileSignature, Save, Info,
  Lock, Unlock, AlertTriangle, Sparkles, Utensils, Clock, Check, X, ShieldAlert,
  Dumbbell, Apple, Users
} from 'lucide-react';
import { detectConflicts } from '../lib/preferenceMatcher';

const ALL_TEXTURES = [
  'Plats en sauce', 
  'Viandes / Poisson avec riz ou pommes de terre', 
  'Salades composées', 
  'Sandwichs et wraps', 
  'Gratins', 
  'Smoothies', 
  'Repas froids', 
  'Repas chauds', 
  'Petit-déjeuner sucré', 
  'Petit-déjeuner salé'
];

const ALL_COOKING_MEALS = ['Matin', 'Midi', 'Soir', 'Collation'];

const ALL_EQUIPMENT = [
  { id: 'four', label: 'Four' },
  { id: 'plaques', label: 'Plaques de cuisson' },
  { id: 'micro_ondes', label: 'Micro-ondes' },
  { id: 'blender', label: 'Blender / Mixeur' },
  { id: 'air_fryer', label: 'Air Fryer' },
  { id: 'vapeur', label: 'Cuiseur vapeur' },
  { id: 'balance', label: 'Balance de cuisine' }
];

export const Parametres: React.FC = () => {
  const { currentUser, settings, updateUser, foods, users, removeUserNatifFood, activateUserNatifFood, removeUserNatifTraining, activateUserNatifTraining } = useAppContext();
  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'coach';

  const clientUsers = users?.filter(u => u.role === 'client' || u.role === 'autonomous') || [];
  const [selectedClientId, setSelectedClientId] = useState<string>(() => {
    return clientUsers[0]?.id || 'u_client_1';
  });
  const [adminTab, setAdminTab] = useState<'client' | 'training' | 'system' | 'access'>('client');

  // Conflict dismissal state
  const [dismissedConflict, setDismissedConflict] = useState(false);

  // Global settings state (UI simulation for the premium feel)
  const [appName, setAppName] = useState('Natif Body');
  const [primaryColor, setPrimaryColor] = useState('emerald');
  const [measurementUnit, setMeasurementUnit] = useState('metric');
  const [bmrFormula, setBmrFormula] = useState('mifflin');
  const [proteinMultiplier, setProteinMultiplier] = useState('2.2');
  const [fatMultiplier, setFatMultiplier] = useState('1.0');
  const [enablePmmGlobal, setEnablePmmGlobal] = useState(true);
  const [enableSupplementsGlobal, setEnableSupplementsGlobal] = useState(true);
  const [defaultTrainingFreq, setDefaultTrainingFreq] = useState('3');
  const [painAlertsEnabled, setPainAlertsEnabled] = useState(true);
  const [autoAssignStarterProgram, setAutoAssignStarterProgram] = useState(true);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveMessage('Paramètres globaux Natif Body sauvegardés avec succès.');
      setTimeout(() => setSaveMessage(''), 3000);
    }, 500);
  };

  const targetUser = isAdmin
    ? (users?.find(u => u.id === selectedClientId) || clientUsers[0] || currentUser)
    : currentUser;

  const userSettings = targetUser.settings || settings;

  const handleUpdateSettings = (updates: any) => {
    updateUser(targetUser.id, { settings: { ...userSettings, ...updates } });
    setDismissedConflict(false);
  };

  // Padlocks only restrict client self-editability, never admin/coach
  const isLockedForViewer = (lockKey: 'nutritionalTargets' | 'lifestyle' | 'foodPreferences') => {
    if (isAdmin) return false;
    return Boolean(userSettings.locks?.[lockKey]);
  };

    // Detect conflicts with current allowed foods
    const conflicts = useMemo(() => {
      if (dismissedConflict) return [];
      const allowed = userSettings.allowedFoodIds || [];
      return detectConflicts(allowed, foods, userSettings);
    }, [userSettings, foods, dismissedConflict]);

    // Handle removing conflicting foods from selections
    const handleRemoveConflictingFoods = () => {
      const conflictFoodIds = new Set(conflicts.map(c => c.food.id));
      const currentAllowed = userSettings.allowedFoodIds || [];
      const cleaned = currentAllowed.filter(id => !conflictFoodIds.has(id));
      handleUpdateSettings({ allowedFoodIds: cleaned });
      setDismissedConflict(true);
    };

    // Collective actions for Textures
    const isAllTexturesSelected = (userSettings.mealTextures || []).length === ALL_TEXTURES.length;
    const handleSelectAllTextures = () => {
      handleUpdateSettings({ mealTextures: [...ALL_TEXTURES] });
    };
    const handleDeselectAllTextures = () => {
      handleUpdateSettings({ mealTextures: [] });
    };

    // Collective actions for Cooking Meals
    const isAllMealsSelected = (userSettings.cookingMeals || []).length === ALL_COOKING_MEALS.length;
    const handleSelectAllCookingMeals = () => {
      handleUpdateSettings({ cookingMeals: [...ALL_COOKING_MEALS] });
    };
    const handleDeselectAllCookingMeals = () => {
      handleUpdateSettings({ cookingMeals: [] });
    };

    // Collective actions for Equipment
    const isAllEquipmentSelected = (userSettings.kitchenEquipment || []).length === ALL_EQUIPMENT.length;
    const handleSelectAllEquipment = () => {
      handleUpdateSettings({ kitchenEquipment: ALL_EQUIPMENT.map(e => e.id) });
    };
    const handleDeselectAllEquipment = () => {
      handleUpdateSettings({ kitchenEquipment: [] });
    };

  if (!isAdmin || adminTab === 'client') {
    return (
      <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
        {/* ADMIN TAB SWITCHER & ADHERENT SELECTOR */}
        {isAdmin && (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-4 bg-zinc-900 border border-zinc-800 rounded-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAdminTab('client')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-emerald-500 text-zinc-950 shadow-md"
              >
                <Apple className="w-3.5 h-3.5" />
                Natif Food (Adhérent)
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('training')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-zinc-950 text-sky-400 hover:bg-zinc-800 border border-zinc-800"
              >
                <Dumbbell className="w-3.5 h-3.5" />
                Natif Training
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('system')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
              >
                <Settings className="w-3.5 h-3.5" />
                Généraux
              </button>
              <button
                type="button"
                onClick={() => setAdminTab('access')}
                className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
              >
                <Users className="w-3.5 h-3.5" />
                Utilisateurs & Accès
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 font-medium">Adhérent :</span>
              <select
                value={targetUser.id}
                onChange={(e) => setSelectedClientId(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 text-emerald-400 font-bold text-xs rounded-xl px-3 py-2 outline-none focus:border-emerald-500"
              >
                {clientUsers.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.email || u.id})</option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Paramètres • Natif Food</h2>
            <p className="text-zinc-400 mt-1 font-medium">
              {isAdmin
                ? `Configuration nutritionnelle & préférences de ${targetUser.name} — modifications libres et synchronisées.`
                : 'Ajustez vos préférences, restrictions et cibles nutritionnelles synchronisées.'}
            </p>
          </div>
        </div>

        {/* CONFLICT ALERT BANNER */}
        {conflicts.length > 0 && (
          <div className="bg-amber-950/30 border border-amber-500/40 rounded-2xl p-5 text-amber-300 shadow-lg relative animate-in fade-in slide-in-from-top-3">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h4 className="font-bold text-base text-amber-200">
                  Attention : Conflit détecté entre votre restriction et vos sélections
                </h4>
                <p className="text-xs text-amber-300/90 mt-1 leading-relaxed">
                  Votre contrainte active (<span className="font-bold text-amber-200">{userSettings.dietaryRestriction || 'Régime spécifique'}</span>) 
                  entre en conflit avec <span className="font-bold text-white">{conflicts.length} aliment{conflicts.length > 1 ? 's' : ''}</span> actuellement 
                  sélectionné{conflicts.length > 1 ? 's' : ''} dans votre base :
                </p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {conflicts.slice(0, 6).map(c => (
                    <span key={c.food.id} className="text-xs px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {c.food.name} <span className="text-[10px] text-amber-400/70">({c.reason})</span>
                    </span>
                  ))}
                  {conflicts.length > 6 && (
                    <span className="text-xs px-2 py-0.5 text-amber-400/80">+{conflicts.length - 6} autres</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-amber-500/20">
                  <button
                    onClick={handleRemoveConflictingFoods}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Retirer les {conflicts.length} aliment{conflicts.length > 1 ? 's' : ''} incompatible{conflicts.length > 1 ? 's' : ''}
                  </button>

                  <button
                    onClick={() => setDismissedConflict(true)}
                    className="px-3 py-2 text-zinc-400 hover:text-zinc-200 text-xs font-semibold transition-colors"
                  >
                    Conserver mes choix manuels
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SUMMARY OF ACTIVE PREFERENCES */}
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-sm text-zinc-200 uppercase tracking-wider">
                Résumé des préférences du client
              </h3>
            </div>
            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
              Synchronisé
            </span>
          </div>

          <div className="bg-zinc-950/60 p-3.5 rounded-xl border border-zinc-800/80">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-2">
              Styles de repas favoris ({(userSettings.mealTextures || []).length})
            </span>
            {(userSettings.mealTextures || []).length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {userSettings.mealTextures?.map(t => (
                  <span key={t} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/25">
                    {t}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-xs text-zinc-500 italic">Aucun style sélectionné</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Cuisine & Temps</span>
              <span className="text-xs font-semibold text-zinc-200">
                {userSettings.cookingDesire === 'assemblage' ? 'Assemblage (<15 min)' :
                 userSettings.cookingDesire === 'simple' ? 'Simple (15-30 min)' :
                 userSettings.cookingDesire === 'non' ? 'Sans cuisson' : 'Élaboré / Plats'}
              </span>
            </div>

            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Accompagnement PMM</span>
              <span className={`text-xs font-semibold ${userSettings.pmmSavorySides === 'oui' ? 'text-amber-400' : 'text-emerald-400'}`}>
                {userSettings.pmmSavorySides === 'oui' ? 'Accompagnement autorisé' : 'Plat seul (aucun)'}
              </span>
            </div>

            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Desserts après repas</span>
              <span className={`text-xs font-semibold ${userSettings.dessertPreference === 'oui' ? 'text-amber-400' : 'text-zinc-300'}`}>
                {userSettings.dessertPreference === 'oui' 
                  ? `Oui (${(userSettings.dessertMeals || []).join(' & ') || 'Midi'})`
                  : 'Aucun dessert'}
              </span>
            </div>

            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Contraintes</span>
              <span className="text-xs font-semibold text-zinc-200 truncate block">
                {userSettings.dietaryRestriction && userSettings.dietaryRestriction !== 'none'
                  ? userSettings.dietaryRestriction
                  : 'Sans restriction'}
              </span>
            </div>

            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-800/80">
              <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">Base alimentaire</span>
              <span className="text-xs font-semibold text-emerald-400">
                {(userSettings.allowedFoodIds || []).length} aliments • {(userSettings.allowedPmmIds || []).length} PMM
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Biométrie */}
          <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
            <div className="mb-6 relative z-10">
              <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <Activity className="w-5 h-5 text-emerald-500" />
                </div>
                Biométrie
              </h3>
            </div>
            
            <div className="space-y-5 relative z-10 mt-auto">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Poids (kg)</label>
                <input 
                  type="number" 
                  value={userSettings.weightKg || ''}
                  onChange={(e) => handleUpdateSettings({ weightKg: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-lg font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">Masse Grasse (%)</label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={userSettings.bodyFatUnknown || false}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleUpdateSettings({ bodyFatUnknown: true, bodyFatPercent: undefined });
                          } else {
                            handleUpdateSettings({ bodyFatUnknown: false });
                          }
                        }}
                        className="w-3 h-3 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-900"
                      />
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Inconnue</span>
                    </label>
                  </div>
                  <input 
                    type="number" step="0.1"
                    value={userSettings.bodyFatPercent || ''}
                    disabled={userSettings.bodyFatUnknown}
                    onChange={(e) => handleUpdateSettings({ bodyFatPercent: Number(e.target.value) })}
                    placeholder={userSettings.bodyFatUnknown ? "Non renseignée" : ""}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Taille (cm)</label>
                  <input 
                    type="number" 
                    value={userSettings.heightCm || ''}
                    onChange={(e) => handleUpdateSettings({ heightCm: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Cibles Nutritionnelles */}
          <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col group hover:border-purple-500/30 transition-colors relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 relative z-10">
              <div>
                <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                  <div className="p-2 bg-purple-500/10 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-purple-500" />
                  </div>
                  Cibles Nutritionnelles
                  {userSettings.locks?.nutritionalTargets && (
                    isAdmin ? (
                      <button
                        type="button"
                        onClick={() => handleUpdateSettings({ locks: { ...(userSettings.locks || {}), nutritionalTargets: false } })}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 border border-amber-500/30 text-amber-300 ml-1"
                        title="Verrouillé côté adhérent uniquement — cliquez pour déverrouiller pour l'adhérent"
                      >
                        <Lock className="w-3 h-3" />
                        Verrouillé adhérent
                      </button>
                    ) : (
                      <Lock className="w-4 h-4 text-zinc-500 ml-2" />
                    )
                  )}
                </h3>
              </div>
              
              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                <select disabled={isLockedForViewer('nutritionalTargets')} value={userSettings.dietIntensity || 'moderee'}
                  onChange={(e) => {
                    const val = e.target.value;
                    let newObjective = 'sèche';
                    let newObjectiveDetails = '';
                    if (val.startsWith('tres_peu_restrictive') || val === 'moderee' || val === 'tres_restrictive') {
                      newObjective = 'sèche';
                      newObjectiveDetails = val === 'tres_peu_restrictive' ? 'Très peu restrictive' : (val === 'moderee' ? 'Modérée' : 'Très restrictive');
                    } else if (val === 'maintien_strict') {
                      newObjective = 'maintien';
                    } else if (val === 'pm_legere' || val === 'pm_intense') {
                      newObjective = 'prise_de_masse';
                      newObjectiveDetails = val === 'pm_legere' ? 'Prise de masse propre' : 'Prise de masse rapide';
                    }
                    updateUser(targetUser.id, {
                      objective: newObjective as any,
                      objectiveDetails: newObjectiveDetails,
                      settings: { ...userSettings, dietIntensity: val, objective: newObjective as any, objectiveDetails: newObjectiveDetails }
                    });
                  }}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 text-sm font-semibold focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed outline-none"
                >
                  <option value="tres_peu_restrictive">Sèche - Très peu restrictive (-10%)</option>
                  <option value="moderee">Sèche - Modérée (-20%)</option>
                  <option value="tres_restrictive">Sèche - Agressive (-25%)</option>
                  <option value="maintien_strict">Maintien calorique</option>
                  <option value="pm_legere">Prise de masse propre (+10%)</option>
                  <option value="pm_intense">Prise de masse rapide (+15%)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10 mt-auto">
              <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl p-4">
                <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider block mb-1">Calories</span>
                <input 
                  type="number" 
                  disabled={isLockedForViewer('nutritionalTargets')}
                  value={userSettings.baseKcal || ''}
                  onChange={(e) => {
                    const kcal = Number(e.target.value);
                    const weight = userSettings.weightKg || 80;
                    let p = userSettings.proteinTarget || Math.round(weight * 2.2);
                    let f = userSettings.fatsTarget || Math.round(weight * 1);
                    let c = Math.round((kcal - p * 4 - f * 9) / 4);
                    if (c < 0) {
                      p = Math.round((kcal * 0.3) / 4);
                      f = Math.round((kcal * 0.3) / 9);
                      c = Math.round((kcal * 0.4) / 4);
                    }
                    handleUpdateSettings({ baseKcal: kcal, proteinTarget: p, fatsTarget: f, carbsTarget: c });
                  }}
                  className="w-full bg-transparent text-xl font-bold text-zinc-100 focus:outline-none"
                />
                <span className="text-xs text-zinc-500">kcal/j</span>
              </div>
              <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl p-4">
                <span className="text-blue-500 text-xs font-bold uppercase tracking-wider block mb-1">Protéines</span>
                <input 
                  type="number" 
                  disabled={isLockedForViewer('nutritionalTargets')}
                  value={userSettings.proteinTarget || ''}
                  onChange={(e) => {
                    const p = Number(e.target.value);
                    const nextKcal = Math.round(p * 4 + (userSettings.carbsTarget || 0) * 4 + (userSettings.fatsTarget || 0) * 9);
                    handleUpdateSettings({ proteinTarget: p, baseKcal: nextKcal > 0 ? nextKcal : userSettings.baseKcal });
                  }}
                  className="w-full bg-transparent text-xl font-bold text-blue-400 focus:outline-none"
                />
                <span className="text-xs text-zinc-500">g/j</span>
              </div>
              <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl p-4">
                <span className="text-yellow-500 text-xs font-bold uppercase tracking-wider block mb-1">Glucides</span>
                <input 
                  type="number" 
                  disabled={isLockedForViewer('nutritionalTargets')}
                  value={userSettings.carbsTarget || ''}
                  onChange={(e) => {
                    const c = Number(e.target.value);
                    const nextKcal = Math.round((userSettings.proteinTarget || 0) * 4 + c * 4 + (userSettings.fatsTarget || 0) * 9);
                    handleUpdateSettings({ carbsTarget: c, baseKcal: nextKcal > 0 ? nextKcal : userSettings.baseKcal });
                  }}
                  className="w-full bg-transparent text-xl font-bold text-yellow-400 focus:outline-none"
                />
                <span className="text-xs text-zinc-500">g/j</span>
              </div>
              <div className="bg-zinc-950/50 border border-zinc-800 rounded-xl p-4">
                <span className="text-red-500 text-xs font-bold uppercase tracking-wider block mb-1">Lipides</span>
                <input 
                  type="number" 
                  disabled={isLockedForViewer('nutritionalTargets')}
                  value={userSettings.fatsTarget || ''}
                  onChange={(e) => {
                    const f = Number(e.target.value);
                    const nextKcal = Math.round((userSettings.proteinTarget || 0) * 4 + (userSettings.carbsTarget || 0) * 4 + f * 9);
                    handleUpdateSettings({ fatsTarget: f, baseKcal: nextKcal > 0 ? nextKcal : userSettings.baseKcal });
                  }}
                  className="w-full bg-transparent text-xl font-bold text-red-400 focus:outline-none"
                />
                <span className="text-xs text-zinc-500">g/j</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION: Modes de vie & Besoins */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 group hover:border-blue-500/30 transition-colors relative overflow-hidden">
          <div className="mb-6 relative z-10">
            <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Activity className="w-5 h-5 text-blue-500" />
              </div>
              Modes de vie & Besoins
              {userSettings.locks?.lifestyle && <Lock className="w-4 h-4 text-zinc-500 ml-2" />}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Repas / jour</label>
              <select disabled={isLockedForViewer('lifestyle')} value={userSettings.mealsCount ?? userSettings.mealCount ?? 3}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  handleUpdateSettings({ mealsCount: val, mealCount: val });
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value={2}>2 repas</option>
                <option value={3}>3 repas</option>
                <option value={4}>4 repas</option>
                <option value={5}>5 repas</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Collations</label>
              <select disabled={isLockedForViewer('lifestyle')} value={userSettings.snacksCount ?? userSettings.snackCount ?? 0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  handleUpdateSettings({ snacksCount: val, snackCount: val });
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value={0}>Aucune collation</option>
                <option value={1}>1 collation</option>
                <option value={2}>2 collations</option>
                <option value={3}>3 collations</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Jours d'entraînement</label>
              <select disabled={isLockedForViewer('lifestyle')} value={userSettings.trainingDaysPerWeek ?? userSettings.trainingDays ?? 3}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  handleUpdateSettings({ trainingDaysPerWeek: val, trainingDays: val });
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                {[0,1,2,3,4,5,6,7].map(d => (
                  <option key={d} value={d}>{d} jour{d > 1 ? 's' : ''} / sem</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Régime & Restrictions</label>
              <select disabled={isLockedForViewer('lifestyle')} value={userSettings.dietaryRestriction || 'none'}
                onChange={(e) => handleUpdateSettings({ dietaryRestriction: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="none">Sans restriction</option>
                <option value="vegetarian">Végétarien</option>
                <option value="vegan">Vegan</option>
                <option value="pescatarian">Pescétarien</option>
                <option value="halal">Halal</option>
                <option value="sans_porc">Sans porc</option>
                <option value="sans_lactose">Sans lactose</option>
                <option value="sans_gluten">Sans gluten</option>
              </select>
            </div>
          </div>

          {userSettings.allowedPmmIds && userSettings.allowedPmmIds.length > 0 && (
            <div className="mt-4 pt-4 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label className="block text-xs font-bold text-zinc-300 uppercase tracking-wider">
                  Répartition Prep My Meal XL
                </label>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Une barquette XL contient 2 portions (1 000g). Définissez si elle doit être répartie sur le midi et le soir.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={userSettings.pmmDistribution || 'midi_soir'}
                  onChange={(e) => handleUpdateSettings({ pmmDistribution: e.target.value as any })}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-100 text-xs font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                >
                  <option value="midi_soir">Midi et Soir (Recommandé • 2x 500g)</option>
                  <option value="midi_only">Midi uniquement (500g)</option>
                  <option value="soir_only">Soir uniquement (500g)</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* SECTION: Préférences Alimentaires & Styles avec sélection collective */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 group hover:border-amber-500/30 transition-colors relative overflow-hidden space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10 pb-4 border-b border-zinc-800">
            <div>
              <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-amber-500" />
                </div>
                Styles de repas favoris
                {userSettings.locks?.foodPreferences && <Lock className="w-4 h-4 text-zinc-500 ml-2" />}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Influence directement les suggestions de la base d'aliments et les packs rapides.
              </p>
            </div>

            {/* Collective actions for styles */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAllTextures}
                className="px-3 py-1.5 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 text-xs font-bold rounded-lg border border-amber-500/30 transition-colors"
              >
                Tout sélectionner ({ALL_TEXTURES.length})
              </button>
              <button
                type="button"
                onClick={handleDeselectAllTextures}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs font-semibold rounded-lg transition-colors"
              >
                Tout désélectionner
              </button>
            </div>
          </div>
          
          <div className="relative z-10">
            <div className="flex flex-wrap gap-2">
              {ALL_TEXTURES.map(opt => {
                const isChecked = (userSettings.mealTextures || []).includes(opt);
                return (
                  <label key={opt} className={`flex items-center space-x-2 cursor-pointer px-3.5 py-2 rounded-xl border transition-colors ${
                    isChecked ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}>
                    <input disabled={isLockedForViewer('foodPreferences')} type="checkbox" checked={isChecked}
                      onChange={(e) => {
                        const current = userSettings.mealTextures || [];
                        let next;
                        if (e.target.checked) next = [...current, opt];
                        else next = current.filter(x => x !== opt);
                        handleUpdateSettings({ mealTextures: next });
                      }}
                      className="hidden"
                    />
                    <span className="text-sm font-medium">{opt}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* TEMPS DE PRÉPARATION & CUISINE AVEC SÉLECTION COLLECTIVE */}
          <div className="pt-4 border-t border-zinc-800 relative z-10 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
                  Temps & Désir de cuisiner
                </label>
                <select 
                  disabled={isLockedForViewer('foodPreferences')} 
                  value={userSettings.cookingDesire || 'simple'}
                  onChange={(e) => handleUpdateSettings({ cookingDesire: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                >
                  <option value="assemblage">Assemblage rapide (&lt; 15 min)</option>
                  <option value="simple">Cuisine simple (15 - 30 min)</option>
                  <option value="oui">Plats maison élaborés (&gt; 30 min)</option>
                  <option value="non">Sans cuisson uniquement</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Organisation (Meal Prep)</label>
                <select disabled={isLockedForViewer('foodPreferences')} value={userSettings.mealPrepPreference || 'instant'}
                  onChange={(e) => handleUpdateSettings({ mealPrepPreference: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                >
                  <option value="instant">Cuisine à l'instant</option>
                  <option value="plusieurs_portions">Plusieurs portions</option>
                  <option value="plusieurs_jours">Batch cooking (2-3 jours)</option>
                  <option value="non">Pas de meal prep</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Variété des repas</label>
                <select disabled={isLockedForViewer('foodPreferences')} value={userSettings.mealVariety || 'different'}
                  onChange={(e) => handleUpdateSettings({ mealVariety: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm"
                >
                  <option value="different">Changer tous les jours</option>
                  <option value="repetitif">Répéter certains repas</option>
                  <option value="tres_repetitif">Toujours la même chose</option>
                </select>
              </div>
            </div>

            {/* Repas à cuisiner (Matin, Midi, Soir, Collation) avec actions collectives */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  Repas où vous souhaitez cuisiner
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllCookingMeals}
                    className="text-xs text-amber-400 hover:underline"
                  >
                    Tout sélectionner
                  </button>
                  <span className="text-zinc-600">•</span>
                  <button
                    type="button"
                    onClick={handleDeselectAllCookingMeals}
                    className="text-xs text-zinc-500 hover:text-zinc-300"
                  >
                    Tout désélectionner
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_COOKING_MEALS.map(meal => {
                  const isChecked = (userSettings.cookingMeals || []).includes(meal as any);
                  return (
                    <button
                      key={meal}
                      type="button"
                      onClick={() => {
                        const current = userSettings.cookingMeals || [];
                        const next = isChecked ? current.filter(m => m !== meal) : [...current, meal as any];
                        handleUpdateSettings({ cookingMeals: next });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        isChecked 
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {meal}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Équipements de cuisine avec actions collectives */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">
                  Équipements de cuisine disponibles
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAllEquipment}
                    className="text-xs text-amber-400 hover:underline"
                  >
                    Tout sélectionner
                  </button>
                  <span className="text-zinc-600">•</span>
                  <button
                    type="button"
                    onClick={handleDeselectAllEquipment}
                    className="text-xs text-zinc-500 hover:text-zinc-300"
                  >
                    Tout désélectionner
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_EQUIPMENT.map(eq => {
                  const isChecked = (userSettings.kitchenEquipment || []).includes(eq.id);
                  return (
                    <button
                      key={eq.id}
                      type="button"
                      onClick={() => {
                        const current = userSettings.kitchenEquipment || [];
                        const next = isChecked ? current.filter(id => id !== eq.id) : [...current, eq.id];
                        handleUpdateSettings({ kitchenEquipment: next });
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        isChecked 
                          ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      {eq.label}
                    </button>
                  );
                })}
              </div>
            </div>

          </div>

          {/* RUBRIQUE: Préférences du client (Accompagnements PMM & Desserts) */}
          <div className="pt-6 border-t border-zinc-800 relative z-10 space-y-6">
            <div>
              <h4 className="text-sm font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-2">
                <Utensils className="w-4 h-4 text-emerald-400" />
                Préférences du client : Accompagnements & Desserts
              </h4>
              <p className="text-xs text-zinc-400 mt-1">
                Règles de composition automatique des repas pour le générateur de plans.
              </p>
            </div>

            {/* Question 1: Accompagnement salé PMM */}
            <div className="bg-zinc-950/70 p-4 rounded-xl border border-zinc-800 space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-200 block">
                  1. Lorsqu’un repas contient un plat Prep My Meal, souhaitez-vous ajouter d’autres aliments salés en accompagnement ?
                </label>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Par défaut, lorsqu’un repas contient un Prep My Meal, aucun autre aliment salé n’est ajouté (aucun haricot vert, riz ou légume supplémentaire).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleUpdateSettings({ pmmSavorySides: 'non' })}
                  className={`p-3.5 text-left rounded-xl text-xs font-semibold border transition-all ${
                    (userSettings.pmmSavorySides || 'non') === 'non'
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-bold text-sm">Non, aucun accompagnement salé (plat seul)</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">Option neutre recommandée : plat complet Prep My Meal seul.</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleUpdateSettings({ pmmSavorySides: 'oui' })}
                  className={`p-3.5 text-left rounded-xl text-xs font-semibold border transition-all ${
                    userSettings.pmmSavorySides === 'oui'
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-bold text-sm">Oui, autoriser un accompagnement salé</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">Ajout de légumes ou accompagnements légers si désiré.</div>
                </button>
              </div>
            </div>

            {/* Question 2: Dessert */}
            <div className="bg-zinc-950/70 p-4 rounded-xl border border-zinc-800 space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-200 block">
                  2. Souhaitez-vous avoir un dessert après certains repas ?
                </label>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Par défaut, aucun dessert n'est imposé sans votre accord explicite.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleUpdateSettings({ dessertPreference: 'non' })}
                  className={`p-3.5 text-left rounded-xl text-xs font-semibold border transition-all ${
                    (userSettings.dessertPreference || 'non') === 'non'
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-bold text-sm">Non, aucun dessert (par défaut)</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">Aucun dessert ne sera ajouté automatiquement aux repas.</div>
                </button>

                <button
                  type="button"
                  onClick={() => handleUpdateSettings({ 
                    dessertPreference: 'oui',
                    dessertTypes: userSettings.dessertTypes && userSettings.dessertTypes.length > 0 ? userSettings.dessertTypes : ['fruits_frais'],
                    dessertMeals: userSettings.dessertMeals && userSettings.dessertMeals.length > 0 ? userSettings.dessertMeals : ['Midi']
                  })}
                  className={`p-3.5 text-left rounded-xl text-xs font-semibold border transition-all ${
                    userSettings.dessertPreference === 'oui'
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="font-bold text-sm">Oui, intégrer un dessert</div>
                  <div className="text-[11px] text-zinc-400 mt-0.5">Un dessert équilibré sera calibré selon vos cibles macros.</div>
                </button>
              </div>

              {/* Question 3: Types et repas pour dessert */}
              {userSettings.dessertPreference === 'oui' && (
                <div className="pt-3 border-t border-zinc-800/80 space-y-3">
                  <label className="text-xs font-bold text-emerald-400 block">
                    3. Si oui, quels types de desserts appréciez-vous et à quels repas souhaitez-vous en consommer ?
                  </label>

                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Types de desserts appréciés :</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {[
                        { id: 'fruits_frais', label: 'Fruits frais de saison (banane, fruits rouges)' },
                        { id: 'skyr_laitage', label: 'Skyr, fromage blanc ou yaourt nature' },
                        { id: 'compote', label: 'Compote sans sucre ajouté' },
                        { id: 'chocolat_noir', label: 'Chocolat noir 70%+' }
                      ].map(dt => {
                        const isChecked = (userSettings.dessertTypes || []).includes(dt.id);
                        return (
                          <button
                            key={dt.id}
                            type="button"
                            onClick={() => {
                              const current = userSettings.dessertTypes || [];
                              const next = isChecked ? (current.length > 1 ? current.filter(t => t !== dt.id) : current) : [...current, dt.id];
                              handleUpdateSettings({ dessertTypes: next });
                            }}
                            className={`p-2.5 text-left rounded-lg text-xs font-medium border transition-colors ${
                              isChecked
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                            }`}
                          >
                            {isChecked ? '✓ ' : '+ '} {dt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-zinc-800/50">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">Repas concernés :</span>
                    <div className="flex gap-2">
                      {(['Midi', 'Soir'] as const).map(m => {
                        const isChecked = (userSettings.dessertMeals || []).includes(m);
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => {
                              const current = userSettings.dessertMeals || [];
                              const next = isChecked ? (current.length > 1 ? current.filter(x => x !== m) : current) : [...current, m];
                              handleUpdateSettings({ dessertMeals: next });
                            }}
                            className={`px-4 py-2 rounded-lg text-xs font-bold border transition-colors ${
                              isChecked
                                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                            }`}
                          >
                            {m === 'Midi' ? 'Déjeuner (Midi)' : 'Dîner (Soir)'} {isChecked ? '✓' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    );
  }

  const colors = [
    { id: 'emerald', bg: 'bg-emerald-500', name: 'Émeraude' },
    { id: 'blue', bg: 'bg-blue-500', name: 'Océan' },
    { id: 'purple', bg: 'bg-purple-500', name: 'Améthyste' },
    { id: 'orange', bg: 'bg-orange-500', name: 'Feu' },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* ADMIN TAB SWITCHER */}
      <div className="flex flex-wrap items-center gap-2 p-4 bg-zinc-900 border border-zinc-800 rounded-2xl">
        <button
          type="button"
          onClick={() => setAdminTab('client')}
          className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-zinc-950 text-emerald-400 hover:bg-zinc-800 border border-zinc-800"
        >
          <Apple className="w-3.5 h-3.5" />
          Natif Food (Adhérent)
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('training')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            adminTab === 'training'
              ? 'bg-sky-500 text-zinc-950 shadow-md'
              : 'bg-zinc-950 text-sky-400 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Dumbbell className="w-3.5 h-3.5" />
          Natif Training
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('system')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            adminTab === 'system'
              ? 'bg-emerald-500 text-zinc-950 shadow-md'
              : 'bg-zinc-950 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          Généraux
        </button>
        <button
          type="button"
          onClick={() => setAdminTab('access')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            adminTab === 'access'
              ? 'bg-emerald-500 text-zinc-950 shadow-md'
              : 'bg-zinc-950 text-zinc-300 hover:bg-zinc-800 border border-zinc-800'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Utilisateurs & Accès
        </button>
      </div>

      {adminTab === 'training' ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-black text-zinc-50 tracking-tight flex items-center gap-3">
                <Dumbbell className="w-7 h-7 text-sky-400" />
                <span>Paramètres • Natif Training</span>
              </h2>
              <p className="text-zinc-400 mt-1 font-medium">Configuration des cycles d'entraînement, fréquence par défaut et alertes douleurs.</p>
            </div>
            <button onClick={handleSave} className="flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-zinc-950 px-5 py-2.5 rounded-2xl font-bold transition-all">
              <Save className="w-4 h-4" />
              Enregistrer
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-zinc-100">Fréquence & Attribution par défaut</h3>
              <div>
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider block mb-2">Séances hebdomadaires par défaut</label>
                <select
                  value={defaultTrainingFreq}
                  onChange={(e) => setDefaultTrainingFreq(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 text-sm"
                >
                  <option value="2">2 séances / semaine</option>
                  <option value="3">3 séances / semaine</option>
                  <option value="4">4 séances / semaine</option>
                  <option value="5">5 séances / semaine</option>
                </select>
              </div>
              <label className="flex items-center justify-between p-3.5 bg-zinc-950 rounded-xl border border-zinc-800 cursor-pointer">
                <span className="text-sm font-medium text-zinc-200">Assigner un programme de départ lors de la validation</span>
                <input type="checkbox" checked={autoAssignStarterProgram} onChange={(e) => setAutoAssignStarterProgram(e.target.checked)} className="w-4 h-4 accent-sky-500" />
              </label>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-zinc-100">Sécurité & Alertes Douleurs</h3>
              <label className="flex items-center justify-between p-3.5 bg-zinc-950 rounded-xl border border-zinc-800 cursor-pointer">
                <span className="text-sm font-medium text-zinc-200">Remonter immédiatement les signalements de douleur</span>
                <input type="checkbox" checked={painAlertsEnabled} onChange={(e) => setPainAlertsEnabled(e.target.checked)} className="w-4 h-4 accent-sky-500" />
              </label>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Lorsqu'un adhérent signale une douleur articulaire ou musculaire pendant une séance, une alerte apparaît sur la Vue d'ensemble et sur son profil.
              </p>
            </div>
          </div>
        </div>
      ) : adminTab === 'access' ? (
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-black text-zinc-50 tracking-tight flex items-center gap-3">
              <Users className="w-7 h-7 text-emerald-400" />
              <span>Utilisateurs & Accès aux Modules</span>
            </h2>
            <p className="text-zinc-400 mt-1 font-medium">
              Activez ou désactivez les accès Natif Training et Natif Food et gérez les verrous adhérents. Les administrateurs gardent toujours un contrôle complet.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {clientUsers.map(u => {
              const hasFood = u.hasNatifFood !== false && u.hasNutriCoaching !== false;
              const hasTraining = u.hasNatifTraining !== false && u.hasNatifBody !== false;
              const isTargetLocked = Boolean(u.settings?.locks?.nutritionalTargets);
              return (
                <div key={u.id} className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-bold text-zinc-100">{u.name}</h4>
                      <span className="text-xs text-zinc-500">{u.email} • {u.settings?.baseKcal || 0} kcal</span>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500">PIN: {u.pin || '—'}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => hasTraining ? removeUserNatifTraining(u.id) : activateUserNatifTraining(u.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-colors ${
                        hasTraining ? 'bg-sky-500/15 border-sky-500/30 text-sky-300' : 'bg-zinc-950 border-zinc-800 text-zinc-500'
                      }`}
                    >
                      <Dumbbell className="w-3.5 h-3.5" />
                      Training : {hasTraining ? 'Actif' : 'Inactif'}
                    </button>
                    <button
                      type="button"
                      onClick={() => hasFood ? removeUserNatifFood(u.id) : activateUserNatifFood(u.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-colors ${
                        hasFood ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300' : 'bg-zinc-950 border-zinc-800 text-zinc-500'
                      }`}
                    >
                      <Apple className="w-3.5 h-3.5" />
                      Food : {hasFood ? 'Actif' : 'Inactif'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateUser(u.id, {
                        settings: {
                          ...(u.settings || settings),
                          locks: { ...(u.settings?.locks || {}), nutritionalTargets: !isTargetLocked }
                        }
                      })}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-colors ${
                        isTargetLocked ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                      }`}
                    >
                      {isTargetLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      Cibles adhérent : {isTargetLocked ? 'Verrouillées' : 'Libres'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Paramètres Généraux • Natif Body</h2>
          <p className="text-zinc-400 mt-2 font-medium">Configuration globale du système et de l'algorithme nutritionnel.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
        >
          {isSaving ? <Activity className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          Sauvegarder
        </button>
      </div>

      {saveMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-6 py-4 rounded-2xl font-medium flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-5 h-5" />
          {saveMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* SECTION 1: Identité Visuelle */}
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-8 space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-center">
              <Paintbrush className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-zinc-100">Identité & Marque</h3>
          </div>

          <div className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Nom de l'Application</label>
              <input 
                type="text" 
                value={appName}
                onChange={e => setAppName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-colors"
              />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                <ImageIcon className="w-4 h-4" /> Logo de l'espace (URL)
              </label>
              <div className="flex gap-3">
                <input 
                  type="text" 
                  placeholder="https://..."
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-purple-500 transition-colors text-sm"
                />
                <button className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-4 py-3 rounded-xl font-medium transition-colors text-sm">Parcourir</button>
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Couleur d'accentuation</label>
              <div className="flex gap-4">
                {colors.map(c => (
                  <button 
                    key={c.id}
                    onClick={() => setPrimaryColor(c.id)}
                    className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${c.bg} ${primaryColor === c.id ? 'ring-4 ring-zinc-950 ring-offset-2 ring-offset-zinc-400 scale-110' : 'opacity-50 hover:opacity-100'}`}
                    title={c.name}
                  >
                    {primaryColor === c.id && <CheckCircle2 className="w-6 h-6 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: Moteur Nutritionnel */}
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-8 space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-center">
              <Calculator className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-zinc-100">Moteur Nutritionnel</h3>
          </div>

          <div className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider flex justify-between">
                Formule BMR (Métabolisme)
                <span className="text-xs text-zinc-600 normal-case">Défaut global</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setBmrFormula('mifflin')}
                  className={`p-3 rounded-xl border text-sm font-bold transition-all ${bmrFormula === 'mifflin' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                >
                  Mifflin-St Jeor
                </button>
                <button 
                  onClick={() => setBmrFormula('harris')}
                  className={`p-3 rounded-xl border text-sm font-bold transition-all ${bmrFormula === 'harris' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}`}
                >
                  Harris-Benedict
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Multiplicateur Protéines</label>
                <div className="relative">
                  <input 
                    type="number" step="0.1"
                    value={proteinMultiplier}
                    onChange={e => setProteinMultiplier(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-emerald-500 text-sm"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-500">g/kg</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Multiplicateur Lipides</label>
                <div className="relative">
                  <input 
                    type="number" step="0.1"
                    value={fatMultiplier}
                    onChange={e => setFatMultiplier(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-emerald-500 text-sm"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-500">g/kg</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
};
