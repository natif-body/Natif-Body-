const fs = require('fs');

let content = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

// The activeTab === 'resume' block goes from around line 350 to 932.
const resumeStartStr = "{activeTab === 'resume' && (";
const historiqueStartStr = "{activeTab === 'historique' && (";

const startIndex = content.indexOf(resumeStartStr);
const endIndex = content.indexOf(historiqueStartStr);

if (startIndex === -1 || endIndex === -1) {
  console.log("Could not find boundaries");
  process.exit(1);
}

// Make sure to add `Settings2, Search, Crosshair` to lucide imports if needed
let imports = content.match(/import \{([^}]+)\} from 'lucide-react';/);
if (imports) {
  let importStr = imports[1];
  if (!importStr.includes('Crosshair')) importStr += ', Crosshair';
  if (!importStr.includes('Settings2')) importStr += ', Settings2';
  if (!importStr.includes('Brain')) importStr += ', Brain';
  content = content.replace(imports[0], `import {${importStr}} from 'lucide-react';`);
}

const newResumeBlock = `          {activeTab === 'resume' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
              
              {/* SECTION 1 : BIOMÉTRIE ET CIBLES (MACROS) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Biométrie */}
                <div className="lg:col-span-1 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
                  <div className="absolute -top-4 -right-4 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <UserIcon className="w-32 h-32 text-emerald-500" />
                  </div>
                  
                  <div className="mb-6 relative z-10">
                    <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                      <div className="p-2 bg-emerald-500/10 rounded-lg">
                        <Activity className="w-5 h-5 text-emerald-500" />
                      </div>
                      Biométrie
                    </h3>
                    <p className="text-sm text-zinc-400 mt-1">Données physiques actuelles</p>
                  </div>
                  
                  <div className="space-y-5 relative z-10 mt-auto">
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Poids (kg)</label>
                      <input 
                        type="number" 
                        value={clientSettings.weightKg}
                        onChange={(e) => handleUpdateSettings({ weightKg: Number(e.target.value) })}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-lg font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Masse Grasse (%)</label>
                        <input 
                          type="number" step="0.1"
                          value={clientSettings.bodyFatPercent || ''}
                          onChange={(e) => handleUpdateSettings({ bodyFatPercent: Number(e.target.value) })}
                          placeholder="Ex: 15%"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Taille (cm)</label>
                        <input 
                          type="number" 
                          value={clientSettings.heightCm || ''}
                          onChange={(e) => handleUpdateSettings({ heightCm: Number(e.target.value) })}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cibles Nutritionnelles */}
                <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col group hover:border-purple-500/30 transition-colors relative overflow-hidden">
                  <div className="absolute -top-4 -right-4 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                    <Crosshair className="w-40 h-40 text-purple-500" />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 relative z-10">
                    <div>
                      <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                        <div className="p-2 bg-purple-500/10 rounded-lg">
                          <Crosshair className="w-5 h-5 text-purple-500" />
                        </div>
                        Cibles Nutritionnelles
                      </h3>
                      <p className="text-sm text-zinc-400 mt-1">Répartition des macros et objectifs</p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
                      <select 
                        value={clientSettings.dietIntensity || 'moderee'}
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
                          updateUser(currentClient.id, { 
                            objective: newObjective as any, 
                            objectiveDetails: newObjectiveDetails, 
                            settings: { ...clientSettings, dietIntensity: val } 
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
                      
                      <button 
                        onClick={async () => {
                          try {
                            const btn = document.getElementById('ai-calc-btn');
                            if (btn) btn.innerHTML = '<svg class="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>';
                            
                            const res = await fetch('/api/calculate-macros', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ 
                                objective: clientSettings.dietIntensity || 'moderee',
                                weightKg: clientSettings.weightKg,
                                heightCm: clientSettings.heightCm,
                                intensity: clientSettings.dietIntensity || 'moderee'
                              })
                            });
                            if (res.ok) {
                              const data = await res.json();
                              const val = clientSettings.dietIntensity || 'moderee';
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
                                
                              updateUser(currentClient.id, { 
                                objective: newObjective as any, 
                                objectiveDetails: newObjectiveDetails, 
                                settings: { ...clientSettings, dietIntensity: val, baseKcal: data.baseKcal, proteinTarget: data.proteinTarget, carbsTarget: data.carbsTarget, fatsTarget: data.fatsTarget } 
                              });
                            }
                          } catch (e) {}
                          finally {
                            const btn = document.getElementById('ai-calc-btn');
                            if (btn) btn.innerHTML = '<span class="flex items-center gap-2"><Brain class="w-4 h-4" /> Calcul Auto</span>';
                          }
                        }}
                        id="ai-calc-btn"
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-sm transition-colors flex items-center gap-2 whitespace-nowrap shadow-lg shadow-purple-900/20"
                      >
                        <span className="flex items-center gap-2"><Brain className="w-4 h-4" /> Calcul Auto</span>
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-auto relative z-10">
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Calories</label>
                      <input 
                        type="number" 
                        value={clientSettings.baseKcal || ''}
                        onChange={(e) => handleKcalChange(Number(e.target.value))}
                        className="w-full bg-transparent text-zinc-100 text-2xl font-black focus:outline-none"
                      />
                      {totalMacroKcal > 0 && Math.abs(totalMacroKcal - (clientSettings.baseKcal || 0)) > 50 ? (
                        <p className="text-[10px] text-amber-500 mt-1 font-medium bg-amber-500/10 inline-block px-1.5 py-0.5 rounded">Reel: ~{Math.round(totalMacroKcal)} kcal</p>
                      ) : (
                        <p className="text-[10px] text-zinc-600 mt-1">kcal / jour</p>
                      )}
                    </div>
                    
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 border-b-2 border-b-emerald-500">
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Protéines</label>
                      <div className="flex items-baseline gap-1">
                        <input 
                          type="number" 
                          value={clientSettings.proteinTarget || ''}
                          onChange={(e) => handleUpdateSettings({ proteinTarget: Number(e.target.value) })}
                          className="w-full bg-transparent text-zinc-100 text-2xl font-black focus:outline-none"
                        />
                        <span className="text-zinc-500 font-medium">g</span>
                      </div>
                      {totalMacroKcal > 0 && <p className="text-[10px] text-emerald-400 mt-1 font-medium bg-emerald-500/10 inline-block px-1.5 py-0.5 rounded">{proteinPercent}%</p>}
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 border-b-2 border-b-blue-500">
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Glucides</label>
                      <div className="flex items-baseline gap-1">
                        <input 
                          type="number" 
                          value={clientSettings.carbsTarget || ''}
                          onChange={(e) => handleUpdateSettings({ carbsTarget: Number(e.target.value) })}
                          className="w-full bg-transparent text-zinc-100 text-2xl font-black focus:outline-none"
                        />
                        <span className="text-zinc-500 font-medium">g</span>
                      </div>
                      {totalMacroKcal > 0 && <p className="text-[10px] text-blue-400 mt-1 font-medium bg-blue-500/10 inline-block px-1.5 py-0.5 rounded">{carbsPercent}%</p>}
                    </div>

                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 border-b-2 border-b-amber-500">
                      <label className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Lipides</label>
                      <div className="flex items-baseline gap-1">
                        <input 
                          type="number" 
                          value={clientSettings.fatsTarget || ''}
                          onChange={(e) => handleUpdateSettings({ fatsTarget: Number(e.target.value) })}
                          className="w-full bg-transparent text-zinc-100 text-2xl font-black focus:outline-none"
                        />
                        <span className="text-zinc-500 font-medium">g</span>
                      </div>
                      {totalMacroKcal > 0 && <p className="text-[10px] text-amber-400 mt-1 font-medium bg-amber-500/10 inline-block px-1.5 py-0.5 rounded">{fatsPercent}%</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2 : CONFIGURATION DES REPAS */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden group hover:border-blue-500/30 transition-colors">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                  <Settings2 className="w-32 h-32 text-blue-500" />
                </div>
                
                <div className="mb-6 relative z-10">
                  <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                      <Settings2 className="w-5 h-5 text-blue-500" />
                    </div>
                    Structure des repas
                  </h3>
                  <p className="text-sm text-zinc-400 mt-1">Fréquence et préférences d'organisation</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Nombre de repas</label>
                    <select 
                      value={clientSettings.mealCount || 3}
                      onChange={(e) => handleUpdateSettings({ mealCount: Number(e.target.value) })}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 font-medium focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    >
                      <option value={2}>2 repas (Jeûne intermittent)</option>
                      <option value={3}>3 repas (Classique)</option>
                      <option value={4}>4 repas</option>
                      <option value={5}>5 repas (Prise de masse)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Collations</label>
                    <select 
                      value={clientSettings.snackCount || 0}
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
                      value={clientSettings.trainingDays || 3}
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
                      value={clientSettings.dietaryRestriction || 'none'}
                      onChange={(e) => handleUpdateSettings({ dietaryRestriction: e.target.value as any })}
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

              {/* SECTION 3 : PRÉFÉRENCES & AUTONOMIE */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Préférences */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                  <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2 mb-6">
                    <Pizza className="w-5 h-5 text-amber-500" />
                    Préférences du Client
                  </h3>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Styles de repas favoris</label>
                      <div className="flex flex-wrap gap-2">
                        {['Plats en sauce', 'Viandes / Poisson avec riz ou pommes de terre', 'Salades composées', 'Sandwichs et wraps', 'Gratins', 'Smoothies', 'Repas froids', 'Repas chauds', 'Petit-déjeuner sucré', 'Petit-déjeuner salé'].map(opt => {
                          const isChecked = (clientSettings.mealTextures || []).includes(opt);
                          return (
                            <label key={opt} className={\`flex items-center space-x-2 cursor-pointer px-3 py-1.5 rounded-xl border transition-colors \${isChecked ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'}\`}>
                              <input 
                                type="checkbox" 
                                checked={isChecked}
                                onChange={(e) => {
                                  const current = clientSettings.mealTextures || [];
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
                          value={clientSettings.mealPrepPreference || 'instant'}
                          onChange={(e) => handleUpdateSettings({ mealPrepPreference: e.target.value as any })}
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
                          value={clientSettings.mealVariety || 'different'}
                          onChange={(e) => handleUpdateSettings({ mealVariety: e.target.value as any })}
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
                
                {/* Autonomie et Notes Privées */}
                <div className="space-y-6">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                    <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2 mb-6">
                      <Lock className="w-5 h-5 text-red-500" />
                      Niveau d'Autonomie
                    </h3>
                    
                    <div className="flex items-center gap-3 p-1 bg-zinc-950 rounded-xl border border-zinc-800 mb-6">
                      <label className="flex-1 text-center py-2 px-3 rounded-lg bg-zinc-800 text-zinc-100 font-bold text-sm cursor-pointer shadow-sm">
                        <input type="radio" name="mode" defaultChecked className="hidden" />
                        Semi-Autonome
                      </label>
                      <label className="flex-1 text-center py-2 px-3 rounded-lg text-zinc-500 hover:text-zinc-300 font-medium text-sm cursor-pointer transition-colors">
                        <input type="radio" name="mode" className="hidden" />
                        Verrouillé
                      </label>
                      <label className="flex-1 text-center py-2 px-3 rounded-lg text-zinc-500 hover:text-zinc-300 font-medium text-sm cursor-pointer transition-colors">
                        <input type="radio" name="mode" className="hidden" />
                        Autonome
                      </label>
                    </div>

                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Verrouillage Granulaire</h4>
                    <div className="grid grid-cols-2 gap-3">
                      {['Calories Cibles', 'Objectif Protéines', 'Petit-déjeuner', 'Compléments', 'Repas Libres'].map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                          <span className="text-sm font-medium text-zinc-300">{item}</span>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" defaultChecked={idx < 2} className="sr-only peer" />
                            <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-500"></div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 relative overflow-hidden">
                    <h3 className="font-bold text-lg text-amber-500 flex items-center gap-2 mb-4">
                      Notes Privées
                    </h3>
                    <textarea 
                      className="w-full h-32 bg-amber-500/5 border border-amber-500/20 rounded-xl p-4 text-amber-100 placeholder-amber-500/40 focus:ring-1 focus:ring-amber-500 focus:border-amber-500 text-sm outline-none resize-none"
                      defaultValue={currentClient.privateCoachNote}
                      placeholder="Notes invisibles pour le client..."
                    />
                  </div>
                </div>
              </div>

            </div>
          )}
`;

content = content.substring(0, startIndex) + newResumeBlock + content.substring(endIndex);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', content);
console.log('Resume tab updated successfully.');
