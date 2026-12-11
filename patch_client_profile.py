import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

calc_logic = """  const clientHistory = history.filter(h => h.clientId === client.id);
  const clientMessages = messages.filter(m => m.clientId === client.id);

  // Macros Calculation
  const proteinKcal = (settings.proteinTarget || 0) * 4;
  const carbsKcal = (settings.carbsTarget || 0) * 4;
  const fatsKcal = (settings.fatsTarget || 0) * 9;
  const totalMacroKcal = proteinKcal + carbsKcal + fatsKcal;
  
  let proteinPercent = totalMacroKcal > 0 ? Math.round((proteinKcal / totalMacroKcal) * 100) : 0;
  let carbsPercent = totalMacroKcal > 0 ? Math.round((carbsKcal / totalMacroKcal) * 100) : 0;
  let fatsPercent = totalMacroKcal > 0 ? Math.round((fatsKcal / totalMacroKcal) * 100) : 0;

  if (totalMacroKcal > 0) {
    const diff = 100 - (proteinPercent + carbsPercent + fatsPercent);
    if (diff !== 0) {
      const max = Math.max(proteinKcal, carbsKcal, fatsKcal);
      if (max === proteinKcal) proteinPercent += diff;
      else if (max === carbsKcal) carbsPercent += diff;
      else fatsPercent += diff;
    }
  }
"""

content = content.replace("  const clientHistory = history.filter(h => h.clientId === client.id);\n  const clientMessages = messages.filter(m => m.clientId === client.id);", calc_logic)

input_protein = """                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Protéines (g)</label>
                          <input 
                            type="number" 
                            value={settings.proteinTarget || ''}
                            onChange={(e) => updateSettings({ proteinTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>"""

input_protein_new = """                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Protéines (g)</label>
                          <input 
                            type="number" 
                            value={settings.proteinTarget || ''}
                            onChange={(e) => updateSettings({ proteinTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                          {totalMacroKcal > 0 && <p className="text-xs text-zinc-400 mt-1.5 flex items-center"><span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5"></span>{proteinPercent}% des calories</p>}
                        </div>"""

input_carbs = """                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Glucides (g)</label>
                          <input 
                            type="number" 
                            value={settings.carbsTarget || ''}
                            onChange={(e) => updateSettings({ carbsTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>"""

input_carbs_new = """                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Glucides (g)</label>
                          <input 
                            type="number" 
                            value={settings.carbsTarget || ''}
                            onChange={(e) => updateSettings({ carbsTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                          {totalMacroKcal > 0 && <p className="text-xs text-zinc-400 mt-1.5 flex items-center"><span className="w-2 h-2 rounded-full bg-blue-500 mr-1.5"></span>{carbsPercent}% des calories</p>}
                        </div>"""

input_fats = """                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Lipides (g)</label>
                          <input 
                            type="number" 
                            value={settings.fatsTarget || ''}
                            onChange={(e) => updateSettings({ fatsTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>"""

input_fats_new = """                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Lipides (g)</label>
                          <input 
                            type="number" 
                            value={settings.fatsTarget || ''}
                            onChange={(e) => updateSettings({ fatsTarget: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                          {totalMacroKcal > 0 && <p className="text-xs text-zinc-400 mt-1.5 flex items-center"><span className="w-2 h-2 rounded-full bg-amber-500 mr-1.5"></span>{fatsPercent}% des calories</p>}
                        </div>"""


content = content.replace(input_protein, input_protein_new)
content = content.replace(input_carbs, input_carbs_new)
content = content.replace(input_fats, input_fats_new)

# Add calories macro breakdown too
input_cals = """                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Calorique (kcal)</label>
                          <input 
                            type="number" 
                            value={settings.baseKcal || ''}
                            onChange={(e) => updateSettings({ baseKcal: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                        </div>"""

input_cals_new = """                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Calorique (kcal)</label>
                          <input 
                            type="number" 
                            value={settings.baseKcal || ''}
                            onChange={(e) => updateSettings({ baseKcal: Number(e.target.value) })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          />
                          {totalMacroKcal > 0 && Math.abs(totalMacroKcal - (settings.baseKcal || 0)) > 50 && (
                            <p className="text-xs text-amber-500 mt-1.5">Total macros: ~{Math.round(totalMacroKcal)} kcal</p>
                          )}
                        </div>"""

content = content.replace(input_cals, input_cals_new)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
