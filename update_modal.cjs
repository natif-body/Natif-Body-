const fs = require('fs');

let content = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

// Replace state definition
content = content.replace(
  /const \[newItem, setNewItem\] = useState\(\{ name: '', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' \}\);/,
  `const [newItem, setNewItem] = useState({ name: '', brand: '', shop: '', family: 'Autres', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' });`
);

// Replace modal UI
const oldModal = /\{\s*showAddModal && \([\s\S]*?\)\s*\}/;

const newModal = `{showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center shrink-0">
              <h3 className="font-bold text-xl text-zinc-100">Ajouter un élément</h3>
              <button onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
              
              {/* Informations générales */}
              <div className="space-y-4">
                <h4 className="text-emerald-400 font-semibold text-sm uppercase tracking-wider">Informations générales</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Nom du produit *</label>
                    <input 
                      type="text" 
                      value={newItem.name} 
                      onChange={e => setNewItem({...newItem, name: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="Ex: Blanc de poulet"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Famille</label>
                    <select
                      value={newItem.family}
                      onChange={e => setNewItem({...newItem, family: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none appearance-none"
                    >
                      {FAMILY_LIST.filter(f => f !== 'Tout').map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Marque (Optionnel)</label>
                    <input 
                      type="text" 
                      value={newItem.brand} 
                      onChange={e => setNewItem({...newItem, brand: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="Ex: Fleury Michon"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Enseigne / Magasin (Optionnel)</label>
                    <input 
                      type="text" 
                      value={newItem.shop} 
                      onChange={e => setNewItem({...newItem, shop: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="Ex: Carrefour, Grand Frais..."
                    />
                  </div>
                </div>
              </div>

              {/* Valeurs nutritionnelles */}
              <div className="space-y-4">
                <h4 className="text-emerald-400 font-semibold text-sm uppercase tracking-wider flex items-center justify-between">
                  Valeurs nutritionnelles
                  <div className="flex items-center gap-2 text-zinc-100 normal-case tracking-normal">
                    <span className="text-xs text-zinc-400">Unité :</span>
                    <select
                      value={newItem.unit}
                      onChange={e => setNewItem({...newItem, unit: e.target.value})}
                      className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="100g">Pour 100g</option>
                      <option value="100ml">Pour 100ml</option>
                      <option value="portion">Par portion</option>
                    </select>
                  </div>
                </h4>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Calories (kcal)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={newItem.kcal || ''} 
                      onChange={e => setNewItem({...newItem, kcal: Number(e.target.value)})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Protéines (g)</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.1"
                      value={newItem.protein || ''} 
                      onChange={e => setNewItem({...newItem, protein: Number(e.target.value)})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Glucides (g)</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.1"
                      value={newItem.carbs || ''} 
                      onChange={e => setNewItem({...newItem, carbs: Number(e.target.value)})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Lipides (g)</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.1"
                      value={newItem.fat || ''} 
                      onChange={e => setNewItem({...newItem, fat: Number(e.target.value)})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-zinc-800 flex gap-3 shrink-0">
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={() => {
                  addFood({
                    ...newItem,
                    id: 'food_' + Date.now(),
                    foodType: 'custom',
                    shop: newItem.shop || 'Mes produits',
                  } as any);
                  setShowAddModal(false);
                  setNewItem({ name: '', brand: '', shop: '', family: 'Autres', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' });
                }}
                className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 disabled:text-emerald-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-emerald-900/20 disabled:shadow-none"
                disabled={!newItem.name}
              >
                Enregistrer l'aliment
              </button>
            </div>
          </div>
        </div>
      )}`;

content = content.replace(oldModal, newModal);

fs.writeFileSync('src/pages/BaseAliments.tsx', content);
console.log('Modal updated.');
