import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

weight_block_old = """                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Poids (kg)</label>
                        <input 
                          type="number" 
                          value={settings.weightKg}
                          onChange={(e) => updateSettings({ weightKg: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Taille (cm)</label>"""

weight_block_new = """                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Poids (kg)</label>
                        <input 
                          type="number" 
                          value={settings.weightKg}
                          onChange={(e) => updateSettings({ weightKg: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1 flex justify-between">
                          <span>Masse grasse (%)</span>
                          <span className="text-[10px] text-zinc-500">{settings.bodyFatPercent === undefined || settings.bodyFatPercent === null ? '(Inconnu)' : ''}</span>
                        </label>
                        <input 
                          type="number" 
                          value={settings.bodyFatPercent || ''}
                          onChange={(e) => updateSettings({ bodyFatPercent: e.target.value ? Number(e.target.value) : undefined as any })}
                          placeholder={settings.bodyFatPercent === undefined || settings.bodyFatPercent === null ? 'Inconnu' : ''}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Taille (cm)</label>"""

if "Masse grasse (%)" not in content:
    content = content.replace(weight_block_old, weight_block_new)

    # Change grid-cols-4 to grid-cols-5 ? Or adjust the layout
    # Currently it's `grid-cols-2 md:grid-cols-4 gap-4` and there's 3 items (Weight, Height, AI Calc which is col-span-2)
    # If we add BodyFat, it's 4 items. Let's make AI Calc `col-span-4 md:col-span-4` and put Weight, BodyFat, Height on one row.
    content = content.replace('<div className="grid grid-cols-2 md:grid-cols-4 gap-4">', '<div className="grid grid-cols-2 md:grid-cols-3 gap-4">')
    content = content.replace('<div className="col-span-2">', '<div className="col-span-2 md:col-span-3">')
    
    with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
        f.write(content)
    print("Updated ClientProfile.tsx with body fat")
else:
    print("Masse grasse already in ClientProfile")
