const fs = require('fs');

const file = 'src/pages/Parametres.tsx';
let code = fs.readFileSync(file, 'utf8');

const clientSettingsUI = `
    const userSettings = currentUser.settings || settings;

    const handleUpdateSettings = (updates) => {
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
                      objective: newObjective, 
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

        {/* Préférences & Modes de Vie */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 group hover:border-amber-500/30 transition-colors relative overflow-hidden">
          <div className="flex flex-col sm:flex-row gap-8 relative z-10">
            <div className="w-full sm:w-1/3">
              <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2 mb-2">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Activity className="w-5 h-5 text-amber-500" />
                </div>
                Préférences
              </h3>
              <p className="text-sm text-zinc-400">Structure des journées et options alimentaires.</p>
            </div>
            
            <div className="w-full sm:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Repas par jour</label>
                <select 
                  value={userSettings.mealsPerDay || 4}
                  onChange={(e) => handleUpdateSettings({ mealsPerDay: Number(e.target.value) })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-sm focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                >
                  <option value={2}>2 repas (Jeûne intermittent)</option>
                  <option value={3}>3 repas (Classique)</option>
                  <option value={4}>4 repas (+1 Collation)</option>
                  <option value={5}>5 repas (+2 Collations)</option>
                  <option value={6}>6 repas (Bodybuilding)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Temps de préparation</label>
                <select 
                  value={userSettings.prepTimePreference || 'medium'}
                  onChange={(e) => handleUpdateSettings({ prepTimePreference: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-sm focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                >
                  <option value="fast">Rapide (Moins de 15 min)</option>
                  <option value="medium">Moyen (15-30 min)</option>
                  <option value="slow">Gastronome (Plus de 30 min)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
`;

const adminRegex = /if \(!isAdmin\) \{[\s\S]*?return \([\s\S]*?\}\s*const colors =/m;

if (adminRegex.test(code)) {
  code = code.replace(/if \(!isAdmin\) \{[\s\S]*?\}\s*const colors =/m, `if (!isAdmin) {
    ${clientSettingsUI}
  }

  const colors =`);
  // also add updateUser to useAppContext destructuring if missing
  if (!code.includes('updateUser')) {
    code = code.replace(/const { currentUser, settings } = useAppContext\(\);/g, 'const { currentUser, settings, updateUser } = useAppContext();');
    // If not found above, find the destructuring
    code = code.replace(/const { currentUser } = useAppContext\(\);/g, 'const { currentUser, settings, updateUser } = useAppContext();');
  }

  fs.writeFileSync(file, code);
  console.log("Patched Parametres.tsx successfully");
} else {
  console.log("Regex did not match");
}
