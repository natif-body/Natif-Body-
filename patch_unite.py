import re

with open('src/pages/BaseAliments.tsx', 'r') as f:
    content = f.read()

old_unit = """              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Unité</label>
                <input 
                  type="text" 
                  value={newItem.unit} 
                  onChange={e => setNewItem({...newItem, unit: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50"
                  placeholder={tab === 'foods' ? '100g' : '1 kg'}
                />
              </div>"""

new_unit = """              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Unité</label>
                {tab === 'foods' ? (
                  <select
                    value={newItem.unit}
                    onChange={e => setNewItem({...newItem, unit: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="100g">Pour 100 Grammes (100g)</option>
                    <option value="100ml">Pour 100 Millilitres (100ml)</option>
                  </select>
                ) : (
                  <input 
                    type="text" 
                    value={newItem.unit} 
                    onChange={e => setNewItem({...newItem, unit: e.target.value})}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
                    placeholder={tab === 'pmm' ? 'ex: 1 portion (500g)' : 'ex: 1 gélule'}
                  />
                )}
              </div>"""

content = content.replace(old_unit, new_unit)

with open('src/pages/BaseAliments.tsx', 'w') as f:
    f.write(content)
