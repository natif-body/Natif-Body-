import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

start_marker = '<h3 className="text-lg font-bold text-zinc-50 mb-4">Paramètres du Plan Alimentaire</h3>'
end_marker = '{/* Preferences Form */}'

if start_marker in content and end_marker in content:
    pre = content.split(start_marker)[0]
    post = content.split(end_marker)[1]
    
    new_block = """<h3 className="text-lg font-bold text-zinc-50 mb-4">Paramètres du Plan Alimentaire</h3>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Poids (kg)</label>
                        <input 
                          type="number" 
                          value={settings.weightKg}
                          onChange={(e) => updateSettings({ weightKg: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Taille (cm)</label>
                        <input 
                          type="number" 
                          value={settings.heightCm || ''}
                          onChange={(e) => updateSettings({ heightCm: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          placeholder="Ex: 180"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs text-zinc-500 font-medium mb-1 flex items-center text-emerald-500">
                          <Wand2 className="w-3 h-3 mr-1" /> Calcul automatique (IA) : Objectif
                        </label>
                        <div className="flex gap-2">
                          <select 
                            value={settings.dietIntensity || 'moderee'}
                            onChange={(e) => updateSettings({ dietIntensity: e.target.value })}
                            className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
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
                                    objective: settings.dietIntensity || 'moderee',
                                    weightKg: settings.weightKg,
                                    heightCm: settings.heightCm,
                                    intensity: settings.dietIntensity || 'moderee'
                                  })
                                });
                                if (res.ok) {
                                  const data = await res.json();
                                  updateSettings({ baseKcal: data.baseKcal, proteinTarget: data.proteinTarget });
                                }
                              } catch (e) {}
                              finally {
                                const btn = document.getElementById('ai-calc-btn');
                                if (btn) btn.innerHTML = 'Calculer & Appliquer';
                              }
                            }}
                            id="ai-calc-btn"
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-sm transition-colors whitespace-nowrap"
                          >
                            Calculer & Appliquer
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Calorique (kcal)</label>
                        <input 
                          type="number" 
                          value={settings.baseKcal}
                          onChange={(e) => updateSettings({ baseKcal: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Protéines (g)</label>
                        <input 
                          type="number" 
                          value={settings.proteinTarget}
                          onChange={(e) => updateSettings({ proteinTarget: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Preferences Form */
"""
    content = pre + new_block + post
    with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
        f.write(content)
    print("Fixed ClientProfile parameters section")

