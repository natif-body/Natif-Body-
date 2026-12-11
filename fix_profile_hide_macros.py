import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

# Add the manual button
btn_old = """                          <button 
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
                                  updateSettings({ baseKcal: data.baseKcal, proteinTarget: data.proteinTarget, carbsTarget: data.carbsTarget, fatsTarget: data.fatsTarget });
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
                        </div>"""

btn_new = """                          <button 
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
                                  updateSettings({ baseKcal: data.baseKcal, proteinTarget: data.proteinTarget, carbsTarget: data.carbsTarget, fatsTarget: data.fatsTarget });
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
                          {(!settings.baseKcal || settings.baseKcal === 0) && (
                            <button
                              onClick={() => updateSettings({ baseKcal: 2000, proteinTarget: 150, carbsTarget: 200, fatsTarget: 65 })}
                              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-lg text-sm transition-colors whitespace-nowrap"
                            >
                              Saisir manuellement
                            </button>
                          )}
                        </div>"""

content = content.replace(btn_old, btn_new)


macros_old = """                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-zinc-800">
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Calorique (kcal)</label>
                        <input 
                          type="number" 
                          value={settings.baseKcal || 0}
                          onChange={(e) => updateSettings({ baseKcal: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Protéines (g)</label>
                        <input 
                          type="number" 
                          value={settings.proteinTarget || 0}
                          onChange={(e) => updateSettings({ proteinTarget: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Glucides (g)</label>
                        <input 
                          type="number" 
                          value={settings.carbsTarget || 0}
                          onChange={(e) => updateSettings({ carbsTarget: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Lipides (g)</label>
                        <input 
                          type="number" 
                          value={settings.fatsTarget || 0}
                          onChange={(e) => updateSettings({ fatsTarget: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>"""

macros_new = """                    {(settings.baseKcal && settings.baseKcal > 0) ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-zinc-800">
                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Calorique (kcal)</label>
                          <input 
                            type="number" 
                            value={settings.baseKcal || ''}
                            onChange={(e) => updateSettings({ baseKcal: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Protéines (g)</label>
                          <input 
                            type="number" 
                            value={settings.proteinTarget || ''}
                            onChange={(e) => updateSettings({ proteinTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Glucides (g)</label>
                          <input 
                            type="number" 
                            value={settings.carbsTarget || ''}
                            onChange={(e) => updateSettings({ carbsTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Lipides (g)</label>
                          <input 
                            type="number" 
                            value={settings.fatsTarget || ''}
                            onChange={(e) => updateSettings({ fatsTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>
                      </div>
                    ) : null}"""

content = content.replace(macros_old, macros_new)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
print("Updated macros conditional rendering")

