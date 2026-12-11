import re

with open('src/pages/Parametres.tsx', 'r') as f:
    content = f.read()

# Remove Objectifs Nutritionnels
block_to_remove = """          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-50 uppercase tracking-wider">Objectifs Nutritionnels</h3>
            
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Palier calorique moyen (kcal)</label>
              <input 
                type="number"
                value={formData.baseKcal}
                onChange={e => setFormData({...formData, baseKcal: parseInt(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Cible Protéines (g)</label>
              <input 
                type="number"
                value={formData.proteinTarget}
                onChange={e => setFormData({...formData, proteinTarget: parseInt(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Séances Musculation / Semaine</label>
              <input 
                type="number"
                value={formData.trainingDaysPerWeek}
                onChange={e => setFormData({...formData, trainingDaysPerWeek: parseInt(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50"
              />
            </div>
          </div>"""

if block_to_remove in content:
    content = content.replace(block_to_remove, '')

# Update Masse grasse
masse_grasse_old = """            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Masse grasse (%)</label>
              <input 
                type="number" step="0.1"
                value={formData.bodyFatPercent}
                onChange={e => setFormData({...formData, bodyFatPercent: parseFloat(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50"
              />
            </div>"""

masse_grasse_new = """            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-zinc-300">Masse grasse (%)</label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={formData.bodyFatPercent === undefined || formData.bodyFatPercent === null}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setFormData({...formData, bodyFatPercent: undefined as any});
                      } else {
                        setFormData({...formData, bodyFatPercent: 15});
                      }
                    }}
                    className="rounded border-zinc-700 text-emerald-600 focus:ring-emerald-600 bg-zinc-900"
                  />
                  <span className="text-xs text-zinc-400">Inconnu</span>
                </label>
              </div>
              <input 
                type="number" step="0.1"
                value={formData.bodyFatPercent || ''}
                disabled={formData.bodyFatPercent === undefined || formData.bodyFatPercent === null}
                onChange={e => setFormData({...formData, bodyFatPercent: parseFloat(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed"
                placeholder={formData.bodyFatPercent === undefined || formData.bodyFatPercent === null ? "Non renseigné" : ""}
              />
            </div>"""

content = content.replace(masse_grasse_old, masse_grasse_new)

with open('src/pages/Parametres.tsx', 'w') as f:
    f.write(content)
print("Updated Parametres.tsx")
