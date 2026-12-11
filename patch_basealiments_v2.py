import re

with open('src/pages/BaseAliments.tsx', 'r') as f:
    content = f.read()

# 1. Update imports to include Trash2
content = content.replace("Package, UtensilsCrossed, Search, Plus, Mic, Camera, Loader2, CheckCircle2, X", "Package, UtensilsCrossed, Search, Plus, Mic, Camera, Loader2, CheckCircle2, X, Trash2")

# 2. Add delete functions from context
content = content.replace("const { foods, prepMyMeals, addFood, addPrepMyMeal } = useAppContext();", "const { foods, prepMyMeals, addFood, addPrepMyMeal, deleteFood, deletePrepMyMeal } = useAppContext();")

# 3. Update resetNewItem to dynamically set unit
reset_item_old = """  const resetNewItem = () => {
    setNewItem({ name: '', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' });
    setSuggestions([]);
  };"""
reset_item_new = """  const resetNewItem = (currentTab: 'foods' | 'pmm') => {
    setNewItem({ name: '', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: currentTab === 'foods' ? '100g' : '1 kg' });
    setSuggestions([]);
  };"""
content = content.replace(reset_item_old, reset_item_new)

# 4. Update the calls to resetNewItem
content = content.replace("resetNewItem();\n  };", "resetNewItem(tab);\n  };")
content = content.replace("resetNewItem(); setShowAddModal(true);", "resetNewItem(tab); setShowAddModal(true);")

# 5. Update Table headers and rows for foods
foods_header_old = """                  <th className="px-6 py-4">Lipides</th>
                  <th className="px-6 py-4">Unité</th>
                </tr>"""
foods_header_new = """                  <th className="px-6 py-4">Lipides</th>
                  <th className="px-6 py-4">Unité</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>"""
content = content.replace(foods_header_old, foods_header_new)

foods_row_old = """                    <td className="px-6 py-4">{f.fat}g</td>
                    <td className="px-6 py-4 text-zinc-400">{f.unit}</td>
                  </tr>"""
foods_row_new = """                    <td className="px-6 py-4">{f.fat}g</td>
                    <td className="px-6 py-4 text-zinc-400">{f.unit}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => deleteFood(f.id)} className="p-2 text-red-500/50 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>"""
content = content.replace(foods_row_old, foods_row_new)

# 6. Update Table headers and rows for PMM
pmm_header_old = """                  <th className="px-6 py-4">Lipides</th>
                  <th className="px-6 py-4">Usage</th>
                </tr>"""
pmm_header_new = """                  <th className="px-6 py-4">Lipides</th>
                  <th className="px-6 py-4">Unité</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>"""
content = content.replace(pmm_header_old, pmm_header_new)

pmm_row_old = """                    <td className="px-6 py-4">{p.fat}g</td>
                    <td className="px-6 py-4 text-zinc-400">{p.ranking}</td>
                  </tr>"""
pmm_row_new = """                    <td className="px-6 py-4">{p.fat}g</td>
                    <td className="px-6 py-4 text-zinc-400">{p.ranking}</td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => deletePrepMyMeal(p.id)} className="p-2 text-red-500/50 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>"""
content = content.replace(pmm_row_old, pmm_row_new)

# 7. Update Modal input labels and placeholders
modal_label_old = """                <label className="block text-sm font-medium text-zinc-400 mb-1">{tab === 'foods' ? 'Unité (ex: 100g, 1 portion)' : 'Usage (ex: Top Tier)'}</label>"""
modal_label_new = """                <label className="block text-sm font-medium text-zinc-400 mb-1">Unité</label>"""
content = content.replace(modal_label_old, modal_label_new)

modal_placeholder_old = """                  placeholder={tab === 'foods' ? '100g' : 'Top Tier'}"""
modal_placeholder_new = """                  placeholder={tab === 'foods' ? '100g' : '1 kg'}"""
content = content.replace(modal_placeholder_old, modal_placeholder_new)

with open('src/pages/BaseAliments.tsx', 'w') as f:
    f.write(content)
