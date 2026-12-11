const fs = require('fs');

const code = `import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { 
  Settings, Paintbrush, Database, Image as ImageIcon, 
  CheckCircle2, Activity, Calculator, Beaker, FileSignature, Save, Info
} from 'lucide-react';

export const Parametres: React.FC = () => {
  const { currentUser, settings, updateUser } = useAppContext();
  const isAdmin = currentUser.role === 'admin' || currentUser.role === 'coach';

  // Global settings state (UI simulation for the premium feel)
  const [appName, setAppName] = useState('NutriCoaching');
  const [primaryColor, setPrimaryColor] = useState('emerald');
  const [measurementUnit, setMeasurementUnit] = useState('metric');
  const [bmrFormula, setBmrFormula] = useState('mifflin');
  const [proteinMultiplier, setProteinMultiplier] = useState('2.2');
  const [fatMultiplier, setFatMultiplier] = useState('1.0');
  const [enablePmmGlobal, setEnablePmmGlobal] = useState(true);
  const [enableSupplementsGlobal, setEnableSupplementsGlobal] = useState(true);
  
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveMessage('Paramètres globaux sauvegardés avec succès.');
      setTimeout(() => setSaveMessage(''), 3000);
    }, 800);
  };

  if (!isAdmin) {
    const userSettings = currentUser.settings || settings;

    const handleUpdateSettings = (updates: any) => {
      updateUser(currentUser.id, { settings: { ...userSettings, ...updates } });
    };

    return (
      <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Paramètres</h2>
            <p className="text-zinc-400 mt-2 font-medium">Ajustez vos préférences et cibles nutritionnelles.</p>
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
                  <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Masse Grasse (%)</label>
                  <input 
                    type="number" step="0.1"
                    value={userSettings.bodyFatPercent || ''}
                    onChange={(e) => handleUpdateSettings({ bodyFatPercent: Number(e.target.value) })}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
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
                </h3>
              </div>
              
              <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                <select 
                  value={userSettings.dietIntensity || 'moderee'}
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
                      newObjectiveDetails = val === 'pm_legere' ? 'Légère' : 'Intense';
                    }
                    updateUser(currentUser.id, { 
                      objective: newObjective as any, 
                      objectiveDetails: newObjectiveDetails, 
                      settings: { ...userSettings, dietIntensity: val } 
                    });
                  }}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-zinc-100 text-sm focus:ring-1 focus:ring-purple-500 focus:border-purple-500 outline-none"
                >
                  <option value="tres_peu_restrictive">Sèche - Très peu restrictive</option>
                  <option value="moderee">Sèche - Modérée</option>
                  <option value="tres_restrictive">Sèche - Très restrictive (Agressif)</option>
                  <option value="maintien_strict">Maintien calorique</option>
                  <option value="pm_legere">Prise de masse - Légère</option>
                  <option value="pm_intense">Prise de masse - Intense</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 relative z-10 mt-auto">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Calories</label>
                <input 
                  type="number" 
                  value={userSettings.baseKcal || ''}
                  onChange={(e) => handleUpdateSettings({ baseKcal: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-lg font-bold focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Prot (g)</label>
                <input 
                  type="number" 
                  value={userSettings.proteinTarget || ''}
                  onChange={(e) => handleUpdateSettings({ proteinTarget: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Gluc (g)</label>
                <input 
                  type="number" 
                  value={userSettings.carbsTarget || ''}
                  onChange={(e) => handleUpdateSettings({ carbsTarget: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Lipides (g)</label>
                <input 
                  type="number" 
                  value={userSettings.fatsTarget || ''}
                  onChange={(e) => handleUpdateSettings({ fatsTarget: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modes de vie & Besoins caloriques */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 group hover:border-blue-500/30 transition-colors relative overflow-hidden">
          <div className="mb-6 relative z-10">
            <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <Activity className="w-5 h-5 text-blue-500" />
              </div>
              Modes de vie & Besoins
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Repas / jour</label>
              <select 
                value={userSettings.mealCount || 3}
                onChange={(e) => handleUpdateSettings({ mealCount: Number(e.target.value) })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value={2}>2 repas</option>
                <option value={3}>3 repas</option>
                <option value={4}>4 repas</option>
                <option value={5}>5 repas</option>
                <option value={6}>6 repas</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Collations</label>
              <select 
                value={userSettings.snackCount || 0}
                onChange={(e) => handleUpdateSettings({ snackCount: Number(e.target.value) })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value={0}>Aucune collation</option>
                <option value={1}>1 collation</option>
                <option value={2}>2 collations</option>
                <option value={3}>3 collations</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Jours d'entraînement</label>
              <select 
                value={userSettings.trainingDays || 3}
                onChange={(e) => handleUpdateSettings({ trainingDays: Number(e.target.value) })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                {[0,1,2,3,4,5,6,7].map(d => (
                  <option key={d} value={d}>{d} jour{d > 1 ? 's' : ''} / sem</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Régime spécial</label>
              <select 
                value={userSettings.dietaryRestriction || 'none'}
                onChange={(e) => handleUpdateSettings({ dietaryRestriction: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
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
        </div>

        {/* Préférences Alimentaires */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 group hover:border-amber-500/30 transition-colors relative overflow-hidden">
          <div className="mb-6 relative z-10">
            <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
              <div className="p-2 bg-amber-500/10 rounded-lg">
                <CheckCircle2 className="w-5 h-5 text-amber-500" />
              </div>
              Préférences Alimentaires
            </h3>
          </div>
          
          <div className="space-y-6 relative z-10">
            <div>
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Styles de repas favoris</label>
              <div className="flex flex-wrap gap-2">
                {['Plats en sauce', 'Viandes / Poisson avec riz ou pommes de terre', 'Salades composées', 'Sandwichs et wraps', 'Gratins', 'Smoothies', 'Repas froids', 'Repas chauds', 'Petit-déjeuner sucré', 'Petit-déjeuner salé'].map(opt => {
                  const isChecked = (userSettings.mealTextures || []).includes(opt);
                  return (
                    <label key={opt} className={\`flex items-center space-x-2 cursor-pointer px-3 py-1.5 rounded-xl border transition-colors \${isChecked ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}\`}>
                      <input 
                        type="checkbox" 
                        checked={isChecked}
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
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Meal Prep</label>
                <select 
                  value={userSettings.mealPrepPreference || 'instant'}
                  onChange={(e) => handleUpdateSettings({ mealPrepPreference: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                >
                  <option value="instant">Cuisine à l'instant</option>
                  <option value="plusieurs_portions">Plusieurs portions</option>
                  <option value="plusieurs_jours">Batch cooking (2-3j)</option>
                  <option value="non">Pas de meal prep</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Variété</label>
                <select 
                  value={userSettings.mealVariety || 'different'}
                  onChange={(e) => handleUpdateSettings({ mealVariety: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                >
                  <option value="different">Changer tous les jours</option>
                  <option value="repetitif">Répéter certains repas</option>
                  <option value="tres_repetitif">Toujours la même chose</option>
                </select>
              </div>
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Paramètres Généraux</h2>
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
                    className={\`w-12 h-12 rounded-full flex items-center justify-center transition-all \${c.bg} \${primaryColor === c.id ? 'ring-4 ring-zinc-950 ring-offset-2 ring-offset-zinc-400 scale-110' : 'opacity-50 hover:opacity-100'}\`}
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
                  className={\`p-3 rounded-xl border text-sm font-bold transition-all \${bmrFormula === 'mifflin' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}\`}
                >
                  Mifflin-St Jeor
                </button>
                <button 
                  onClick={() => setBmrFormula('harris')}
                  className={\`p-3 rounded-xl border text-sm font-bold transition-all \${bmrFormula === 'harris' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}\`}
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
                    type="number" 
                    step="0.1"
                    value={proteinMultiplier}
                    onChange={e => setProteinMultiplier(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-emerald-500 font-bold"
                  />
                  <span className="absolute right-4 top-3 text-zinc-500 font-bold">g/kg</span>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Multiplicateur Lipides</label>
                <div className="relative">
                  <input 
                    type="number" 
                    step="0.1"
                    value={fatMultiplier}
                    onChange={e => setFatMultiplier(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-emerald-500 font-bold"
                  />
                  <span className="absolute right-4 top-3 text-zinc-500 font-bold">g/kg</span>
                </div>
              </div>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
              <p className="text-xs text-zinc-400 font-medium leading-relaxed">
                Ces valeurs servent de base lors de la création d'un nouveau profil membre. Elles restent 100% modifiables individuellement dans le dossier de chaque membre.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 3: Intégrations & Système */}
        <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-3xl p-8 space-y-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
          
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-center">
              <Database className="w-5 h-5 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-zinc-100">Intégrations & Base</h3>
          </div>

          <div className="space-y-6 relative z-10">
            <div className="flex items-center justify-between p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
              <div>
                <h4 className="font-bold text-zinc-100 mb-1">Module "Prep My Meal"</h4>
                <p className="text-xs text-zinc-500 font-medium">Autoriser l'intégration des plats préparés.</p>
              </div>
              <button 
                onClick={() => setEnablePmmGlobal(!enablePmmGlobal)}
                className={\`w-14 h-8 rounded-full transition-colors relative \${enablePmmGlobal ? 'bg-blue-500' : 'bg-zinc-800'}\`}
              >
                <div className={\`w-6 h-6 bg-white rounded-full absolute top-1 transition-all \${enablePmmGlobal ? 'left-7' : 'left-1'}\`}></div>
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
              <div>
                <h4 className="font-bold text-zinc-100 mb-1">Module "Compléments"</h4>
                <p className="text-xs text-zinc-500 font-medium">Base de données Nutripure & génériques.</p>
              </div>
              <button 
                onClick={() => setEnableSupplementsGlobal(!enableSupplementsGlobal)}
                className={\`w-14 h-8 rounded-full transition-colors relative \${enableSupplementsGlobal ? 'bg-blue-500' : 'bg-zinc-800'}\`}
              >
                <div className={\`w-6 h-6 bg-white rounded-full absolute top-1 transition-all \${enableSupplementsGlobal ? 'left-7' : 'left-1'}\`}></div>
              </button>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-sm font-bold text-zinc-400 uppercase tracking-wider">Unité de mesure</label>
              <select 
                value={measurementUnit}
                onChange={e => setMeasurementUnit(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-100 focus:outline-none focus:border-blue-500 appearance-none font-medium"
              >
                <option value="metric">Système Métrique (kg, cm, ml)</option>
                <option value="imperial">Système Impérial (lbs, ft, oz)</option>
              </select>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
`
fs.writeFileSync('src/pages/Parametres.tsx', code);
console.log("Restored Parametres.tsx cleanly!");
