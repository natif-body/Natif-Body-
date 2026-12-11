import re

with open('src/components/DietGenerator.tsx', 'r') as f:
    content = f.read()

handlers = """  const togglePmm = (id: string) => {
    const newPmms = selectedPmms.includes(id) ? selectedPmms.filter(p => p !== id) : [...selectedPmms, id];
    updateSettings({ allowedPmmIds: newPmms });
  };"""
  
new_handlers = """  const togglePmm = (id: string) => {
    const newPmms = selectedPmms.includes(id) ? selectedPmms.filter(p => p !== id) : [...selectedPmms, id];
    updateSettings({ allowedPmmIds: newPmms });
  };

  const selectAllPmms = () => updateSettings({ allowedPmmIds: prepMyMeals.map(p => p.id) });
  const deselectAllPmms = () => updateSettings({ allowedPmmIds: [] });
  const selectAllFoods = () => updateSettings({ allowedFoodIds: foods.map(f => f.id) });
  const deselectAllFoods = () => updateSettings({ allowedFoodIds: [] });"""

content = content.replace(handlers, new_handlers)

header_pmms_old = """          <div className="flex items-center text-zinc-100 font-bold">
            <UtensilsCrossed className="w-5 h-5 mr-2 text-zinc-400" />
            Plats Prep My Meal
          </div>"""

header_pmms_new = """          <div className="flex items-center justify-between">
            <div className="flex items-center text-zinc-100 font-bold">
              <UtensilsCrossed className="w-5 h-5 mr-2 text-zinc-400" />
              Plats Prep My Meal
            </div>
            <div className="flex space-x-2">
              <button onClick={selectAllPmms} className="text-xs px-2 py-1 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded transition-colors">Tout cocher</button>
              <button onClick={deselectAllPmms} className="text-xs px-2 py-1 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded transition-colors">Rien cocher</button>
            </div>
          </div>"""

header_foods_old = """          <div className="flex items-center text-zinc-100 font-bold">
            <Plus className="w-5 h-5 mr-2 text-zinc-400" />
            Aliments Individuels
          </div>"""

header_foods_new = """          <div className="flex items-center justify-between">
            <div className="flex items-center text-zinc-100 font-bold">
              <Plus className="w-5 h-5 mr-2 text-zinc-400" />
              Aliments Individuels
            </div>
            <div className="flex space-x-2">
              <button onClick={selectAllFoods} className="text-xs px-2 py-1 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded transition-colors">Tout cocher</button>
              <button onClick={deselectAllFoods} className="text-xs px-2 py-1 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded transition-colors">Rien cocher</button>
            </div>
          </div>"""

content = content.replace(header_pmms_old, header_pmms_new)
content = content.replace(header_foods_old, header_foods_new)

with open('src/components/DietGenerator.tsx', 'w') as f:
    f.write(content)
print("Updated bulk select actions")
