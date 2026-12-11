import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

# Update AI calc callback
old_update = "updateSettings({ baseKcal: data.baseKcal, proteinTarget: data.proteinTarget });"
new_update = "updateSettings({ baseKcal: data.baseKcal, proteinTarget: data.proteinTarget, carbsTarget: data.carbsTarget, fatsTarget: data.fatsTarget });"
content = content.replace(old_update, new_update)

# Update Inputs grid
old_inputs = """                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-zinc-800">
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
                    </div>"""

new_inputs = """                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-zinc-800">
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

content = content.replace(old_inputs, new_inputs)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
print("Updated ClientProfile inputs for macros")
