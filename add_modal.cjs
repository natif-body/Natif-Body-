const fs = require('fs');
let content = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

const modalUI = `
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
              <h3 className="font-bold text-xl text-zinc-100">Ajouter un élément</h3>
              <button onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Nom</label>
                <input 
                  type="text" 
                  value={newItem.name} 
                  onChange={e => setNewItem({...newItem, name: e.target.value})}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                  placeholder="Ex: Poulet rôti"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Kcal / 100g</label>
                  <input 
                    type="number" 
                    value={newItem.kcal} 
                    onChange={e => setNewItem({...newItem, kcal: Number(e.target.value)})}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Protéines / 100g</label>
                  <input 
                    type="number" 
                    value={newItem.protein} 
                    onChange={e => setNewItem({...newItem, protein: Number(e.target.value)})}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-3">
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-medium transition-colors"
                >
                  Annuler
                </button>
                <button 
                  onClick={() => {
                    addFood({
                      ...newItem,
                      id: 'food_' + Date.now(),
                      foodType: 'custom',
                      family: 'Autres',
                      shop: 'Mes produits',
                    });
                    setShowAddModal(false);
                    setNewItem({ name: '', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' });
                  }}
                  className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium transition-colors"
                  disabled={!newItem.name}
                >
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
`;

// Insert the modal before the last two closing divs
// The end of the file is currently:
//       </div>
//     </div>
//   );
// };

content = content.replace(/[\s]*<\/div>[\s]*<\/div>[\s]*\);[\s]*\};[\s]*$/, `\n${modalUI}\n      </div>\n    </div>\n  );\n};\n`);

fs.writeFileSync('src/pages/BaseAliments.tsx', content);
