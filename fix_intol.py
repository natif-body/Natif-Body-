import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

intol_old = """                    <div>
                      <label className="block text-xs text-zinc-500 font-medium mb-1">Intolérances & Aversions (Séparées par des virgules)</label>
                      <input 
                        type="text" 
                        value={(settings.intolerances || []).join(', ')}
                        onChange={(e) => {
                          const val = e.target.value;
                          const intol = val.split(',').map(s => s.trim()).filter(Boolean);
                          updateSettings({ intolerances: intol });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        placeholder="Ex: Banane, Lait, Cacahuète, f_banane..."
                      />
                    </div>"""

intol_new = """                    <div>
                      <label className="block text-xs text-zinc-500 font-medium mb-2">Intolérances & Aversions</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(settings.intolerances || []).map(id => {
                          const food = [...foods, ...prepMyMeals].find(item => item.id === id);
                          return (
                            <span key={id} className="bg-red-950/50 text-red-400 px-2 py-1 rounded text-xs flex items-center border border-red-900/50">
                              {food?.name || id}
                              <button 
                                onClick={() => updateSettings({ intolerances: settings.intolerances?.filter(i => i !== id)})}
                                className="ml-2 hover:text-red-300 font-bold"
                              >×</button>
                            </span>
                          );
                        })}
                      </div>

                      <select 
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            const current = settings.intolerances || [];
                            if (!current.includes(e.target.value)) {
                              updateSettings({ intolerances: [...current, e.target.value] });
                            }
                          }
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="">+ Ajouter un aliment ou plat à éviter</option>
                        <optgroup label="Aliments Individuels">
                          {foods.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                        </optgroup>
                        <optgroup label="Plats Prep My Meal">
                          {prepMyMeals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </optgroup>
                      </select>
                    </div>"""

content = content.replace(intol_old, intol_new)

# Clarifying Permissions:
permissions_old = """                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <div className="flex items-center space-x-4 mb-6">
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="mode" defaultChecked className="text-emerald-500 focus:ring-emerald-500" />
                        <span className="text-sm font-bold text-zinc-300">Semi-Autonome</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="mode" className="text-emerald-500 focus:ring-emerald-500" />
                        <span className="text-sm font-bold text-zinc-300">Verrouillé</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="radio" name="mode" className="text-emerald-500 focus:ring-emerald-500" />
                        <span className="text-sm font-bold text-zinc-300">Autonome</span>
                      </label>
                    </div>
                    <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Verrouillage Granulaire</h4>"""

permissions_new = """                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <div className="space-y-3 mb-6">
                      <label className="flex items-start space-x-3 p-3 bg-zinc-900 rounded-lg border border-zinc-800 cursor-pointer hover:border-emerald-500/50 transition-colors">
                        <input type="radio" name="mode" className="mt-0.5 text-emerald-500 focus:ring-emerald-500" />
                        <div>
                          <span className="text-sm font-bold text-zinc-100 block">Verrouillé</span>
                          <span className="text-xs text-zinc-400">Le client ne peut rien modifier. Seul le coach gère le plan alimentaire.</span>
                        </div>
                      </label>
                      <label className="flex items-start space-x-3 p-3 bg-zinc-900 rounded-lg border border-zinc-800 cursor-pointer hover:border-emerald-500/50 transition-colors border-emerald-900/50">
                        <input type="radio" name="mode" defaultChecked className="mt-0.5 text-emerald-500 focus:ring-emerald-500" />
                        <div>
                          <span className="text-sm font-bold text-zinc-100 block">Semi-Autonome</span>
                          <span className="text-xs text-zinc-400">Le client peut modifier certaines parties du plan (définies ci-dessous).</span>
                        </div>
                      </label>
                      <label className="flex items-start space-x-3 p-3 bg-zinc-900 rounded-lg border border-zinc-800 cursor-pointer hover:border-emerald-500/50 transition-colors">
                        <input type="radio" name="mode" className="mt-0.5 text-emerald-500 focus:ring-emerald-500" />
                        <div>
                          <span className="text-sm font-bold text-zinc-100 block">Autonome</span>
                          <span className="text-xs text-zinc-400">Le client a le contrôle total et peut modifier son plan de A à Z.</span>
                        </div>
                      </label>
                    </div>
                    <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Verrouillage Granulaire (Mode Semi-Autonome)</h4>"""

content = content.replace(permissions_old, permissions_new)


with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
print("Updated intolerance selector and permissions")
