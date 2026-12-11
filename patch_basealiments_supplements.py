import re

with open('src/pages/BaseAliments.tsx', 'r') as f:
    content = f.read()

# 1. Update imports for icons and types
content = content.replace("import { Food, PrepMyMeal } from '../types';", "import { Food, PrepMyMeal, Supplement } from '../types';\nimport { Pill } from 'lucide-react';")
content = content.replace("Package, UtensilsCrossed, Search, Plus, Mic, Camera, Loader2, CheckCircle2, X, Trash2", "Package, UtensilsCrossed, Search, Plus, Mic, Camera, Loader2, CheckCircle2, X, Trash2, Pill")

# 2. Update appContext destructuration
content = content.replace("const { foods, prepMyMeals, addFood, addPrepMyMeal, deleteFood, deletePrepMyMeal } = useAppContext();", "const { foods, prepMyMeals, supplements, addFood, addPrepMyMeal, addSupplement, deleteFood, deletePrepMyMeal, deleteSupplement } = useAppContext();")

# 3. Add tab state
content = content.replace("const [tab, setTab] = useState<'foods' | 'pmm'>('foods');", "const [tab, setTab] = useState<'foods' | 'pmm' | 'sup'>('foods');")

# 4. Reset item update
reset_item_old = """  const resetNewItem = (currentTab: 'foods' | 'pmm') => {
    setNewItem({ name: '', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: currentTab === 'foods' ? '100g' : '1 kg' });
    setSuggestions([]);
  };"""
reset_item_new = """  const resetNewItem = (currentTab: 'foods' | 'pmm' | 'sup') => {
    setNewItem({ name: '', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: currentTab === 'foods' ? '100g' : (currentTab === 'pmm' ? '1 kg' : '3 capsules/jour') });
    setSuggestions([]);
  };"""
content = content.replace(reset_item_old, reset_item_new)

# 5. Add Item logic
add_item_old = """    } else {
      addPrepMyMeal({
        id: `pmm_${uuidv4()}`,
        name: newItem.name,
        kcal: newItem.kcal,
        protein: newItem.protein,
        carbs: newItem.carbs,
        fat: newItem.fat,
        ranking: newItem.unit
      });
    }"""
add_item_new = """    } else if (tab === 'pmm') {
      addPrepMyMeal({
        id: `pmm_${uuidv4()}`,
        name: newItem.name,
        kcal: newItem.kcal,
        protein: newItem.protein,
        carbs: newItem.carbs,
        fat: newItem.fat,
        ranking: newItem.unit
      });
    } else {
      addSupplement({
        id: `sup_${uuidv4()}`,
        name: newItem.name,
        kcal: newItem.kcal,
        dose: newItem.unit,
        active: true
      });
    }"""
content = content.replace(add_item_old, add_item_new)

# 6. Tab UI Buttons
tab_buttons_old = """            <button
              onClick={() => setTab('pmm')}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'pmm' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4 mr-2" />
              Prep My Meal
            </button>
          </div>"""
tab_buttons_new = """            <button
              onClick={() => setTab('pmm')}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'pmm' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4 mr-2" />
              Prep My Meal
            </button>
            <button
              onClick={() => setTab('sup')}
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === 'sup' ? 'bg-zinc-100 text-zinc-900' : 'text-zinc-400 hover:bg-zinc-800'
              }`}
            >
              <Pill className="w-4 h-4 mr-2" />
              Compléments
            </button>
          </div>"""
content = content.replace(tab_buttons_old, tab_buttons_new)

# 7. Title logic
content = content.replace("Base de Données ({tab === 'foods' ? 'Aliments' : 'Prep My Meal'})", "Base de Données ({tab === 'foods' ? 'Aliments' : (tab === 'pmm' ? 'Prep My Meal' : 'Compléments')})")

# 8. Search input
search_old = """            placeholder={`Rechercher un ${tab === 'foods' ? 'aliment' : 'plat'} existant dans MA base...`}"""
search_new = """            placeholder={`Rechercher un ${tab === 'foods' ? 'aliment' : (tab === 'pmm' ? 'plat' : 'complément')} existant dans MA base...`}"""
content = content.replace(search_old, search_new)

# 9. Table display
filtered_sup = """  const filteredSups = supplements.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));"""
content = content.replace("  const filteredPmms = prepMyMeals.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));", "  const filteredPmms = prepMyMeals.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));\n" + filtered_sup)

table_old = """          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-950 text-zinc-400 font-medium">
                <tr>
                  <th className="px-6 py-4">Plat PMM</th>"""
table_new = """        ) : tab === 'sup' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-950 text-zinc-400 font-medium">
                <tr>
                  <th className="px-6 py-4">Complément</th>
                  <th className="px-6 py-4">Kcal</th>
                  <th className="px-6 py-4">Dose / Unité</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredSups.length > 0 ? filteredSups.map(s => (
                  <tr key={s.id} className="hover:bg-zinc-950">
                    <td className="px-6 py-4 font-medium text-zinc-50">{s.name}</td>
                    <td className="px-6 py-4">{s.kcal}</td>
                    <td className="px-6 py-4 text-zinc-400">{s.dose}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => deleteSupplement(s.id)} className="p-2 text-red-500/50 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-zinc-500">Aucun complément trouvé.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-950 text-zinc-400 font-medium">
                <tr>
                  <th className="px-6 py-4">Plat PMM</th>"""
content = content.replace(table_old, table_new)

# 10. Add Modal Updates
add_modal_title = """Ajouter un {tab === 'foods' ? 'aliment' : 'plat Prep My Meal'}"""
add_modal_title_new = """Ajouter un {tab === 'foods' ? 'aliment' : (tab === 'pmm' ? 'plat Prep My Meal' : 'complément')}"""
content = content.replace(add_modal_title, add_modal_title_new)

# Hide macro fields if tab === 'sup'
macro_fields = """              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Kcal</label>
                  <input type="number" value={newItem.kcal} onChange={e => setNewItem({...newItem, kcal: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Protéines (g)</label>
                  <input type="number" value={newItem.protein} onChange={e => setNewItem({...newItem, protein: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Glucides (g)</label>
                  <input type="number" value={newItem.carbs} onChange={e => setNewItem({...newItem, carbs: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Lipides (g)</label>
                  <input type="number" value={newItem.fat} onChange={e => setNewItem({...newItem, fat: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
              </div>"""

new_macro_fields = """              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Kcal</label>
                  <input type="number" value={newItem.kcal} onChange={e => setNewItem({...newItem, kcal: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                </div>
                {tab !== 'sup' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-zinc-400 mb-1">Protéines (g)</label>
                      <input type="number" value={newItem.protein} onChange={e => setNewItem({...newItem, protein: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-400 mb-1">Glucides (g)</label>
                      <input type="number" value={newItem.carbs} onChange={e => setNewItem({...newItem, carbs: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-zinc-400 mb-1">Lipides (g)</label>
                      <input type="number" value={newItem.fat} onChange={e => setNewItem({...newItem, fat: Number(e.target.value)})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50" />
                    </div>
                  </>
                )}
              </div>"""
content = content.replace(macro_fields, new_macro_fields)

# 11. Add Supplement support for voice logic
voice_add_old = """                } else {
                  addPrepMyMeal({
                    id: `pmm_${uuidv4()}`,
                    name: f.name,
                    kcal: f.kcal,
                    protein: f.protein,
                    carbs: f.carbs,
                    fat: f.fat,
                    ranking: f.unit || 'Standard'
                  });
                }"""
voice_add_new = """                } else if (tab === 'pmm') {
                  addPrepMyMeal({
                    id: `pmm_${uuidv4()}`,
                    name: f.name,
                    kcal: f.kcal,
                    protein: f.protein,
                    carbs: f.carbs,
                    fat: f.fat,
                    ranking: f.unit || '1 kg'
                  });
                } else {
                  addSupplement({
                    id: `sup_${uuidv4()}`,
                    name: f.name,
                    kcal: f.kcal,
                    dose: f.unit || 'Standard',
                    active: true
                  });
                }"""
content = content.replace(voice_add_old, voice_add_new)

# Fix prompt texts in UI for Voice Modal
voice_text_old = """<span className="font-bold text-zinc-200"> {tab === 'foods' ? 'Aliments' : 'Plats Prep My Meal'}</span>."""
voice_text_new = """<span className="font-bold text-zinc-200"> {tab === 'foods' ? 'Aliments' : (tab === 'pmm' ? 'Plats Prep My Meal' : 'Compléments')}</span>."""
content = content.replace(voice_text_old, voice_text_new)

with open('src/pages/BaseAliments.tsx', 'w') as f:
    f.write(content)
