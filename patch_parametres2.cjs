const fs = require('fs');
const file = 'src/pages/Parametres.tsx';
let code = fs.readFileSync(file, 'utf8');

const regexPrefs = /\{\/\* Préférences & Modes de Vie \*\/\}[\s\S]*?(?=\{\/\*|$)/;

const newPrefs = `{/* Modes de vie & Besoins caloriques */}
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
`;

code = code.replace(regexPrefs, newPrefs);
fs.writeFileSync(file, code);
console.log("Patched");
