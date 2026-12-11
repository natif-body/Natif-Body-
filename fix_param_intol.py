import re

with open('src/pages/Parametres.tsx', 'r') as f:
    content = f.read()

# Make sure useAppContext provides foods and prepMyMeals
if "const { settings, updateSettings } = useAppContext();" in content:
    content = content.replace("const { settings, updateSettings } = useAppContext();", "const { settings, updateSettings, foods, prepMyMeals } = useAppContext();")


intol_old = """            <div>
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
            </div>"""

intol_new = """            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Intolérances & Aversions</label>
              
              <div className="flex flex-wrap gap-2 mb-3">
                {(formData.intolerances || []).map(id => {
                  const food = [...foods, ...prepMyMeals].find(item => item.id === id);
                  return (
                    <span key={id} className="bg-red-950/50 text-red-400 px-2 py-1 rounded text-xs flex items-center border border-red-900/50">
                      {food?.name || id}
                      <button 
                        onClick={() => setFormData({...formData, intolerances: formData.intolerances?.filter(i => i !== id)})}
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
                    const current = formData.intolerances || [];
                    if (!current.includes(e.target.value)) {
                      setFormData({...formData, intolerances: [...current, e.target.value]});
                    }
                  }
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="">+ Ajouter un aliment ou plat à éviter</option>
                <optgroup label="Aliments Individuels">
                  {foods.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </optgroup>
                <optgroup label="Plats Prep My Meal">
                  {prepMyMeals.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </optgroup>
              </select>
              <p className="text-xs text-zinc-500 mt-2">Ton coach verra ces préférences pour créer ton plan alimentaire.</p>
            </div>"""

content = content.replace(intol_old, intol_new)

with open('src/pages/Parametres.tsx', 'w') as f:
    f.write(content)
print("Updated Parametres.tsx intolerances")

