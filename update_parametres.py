import re

with open('src/pages/Parametres.tsx', 'r') as f:
    content = f.read()

# I want to add the questionnaire to the Parametres.tsx page for the client.
# Let's find the closing of the first grid column block.

questionnaire_block = """
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-50 uppercase tracking-wider">Questionnaire & Préférences</h3>
            
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Nombre de repas par jour</label>
              <select 
                value={formData.mealsCount || 3}
                onChange={(e) => setFormData({...formData, mealsCount: Number(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="2">2 repas</option>
                <option value="3">3 repas</option>
                <option value="4">4 repas</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Nombre de collations</label>
              <select 
                value={formData.snacksCount || 1}
                onChange={(e) => setFormData({...formData, snacksCount: Number(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="0">0 collation</option>
                <option value="1">1 collation</option>
                <option value="2">2 collations</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Préférence de répartition</label>
              <select 
                value={formData.timingPreference || 'equilibre'}
                onChange={(e) => setFormData({...formData, timingPreference: e.target.value})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="matin">Mange plus le matin</option>
                <option value="midi">Mange plus le midi</option>
                <option value="soir">Mange plus le soir</option>
                <option value="equilibre">Équilibré</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Intolérances & Aversions (Séparées par des virgules)</label>
              <input 
                type="text" 
                value={(formData.intolerances || []).join(', ')}
                onChange={(e) => {
                  const val = e.target.value;
                  const intol = val.split(',').map(s => s.trim()).filter(Boolean);
                  setFormData({...formData, intolerances: intol});
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Ex: Banane, Lait, Cacahuète..."
              />
              <p className="text-xs text-zinc-500 mt-1">Ton coach verra ces préférences pour créer ton plan alimentaire.</p>
            </div>
          </div>
"""

# Let's insert it inside the grid.
# Original structure of Parametres.tsx has:
# <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
#   <div className="space-y-4">
#     <h3 className="text-sm font-bold text-zinc-50 uppercase tracking-wider">Profil Corporel</h3>

if "Questionnaire & Préférences" not in content:
    content = content.replace('          </div>\n        </div>', '          </div>\n' + questionnaire_block + '        </div>')

with open('src/pages/Parametres.tsx', 'w') as f:
    f.write(content)
print("Updated Parametres.tsx")
