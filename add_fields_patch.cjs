const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

const fields = `
              {tab === 'foods' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Famille</label>
                    <select
                      value={newItem.family || 'Divers'}
                      onChange={e => setNewItem({...newItem, family: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      ${[
                        'Viandes blanches', 'Viandes rouges', 'Poissons maigres', 'Poissons gras', 'Fruits de mer',
                        'Œufs', 'Produits laitiers', 'Féculents et céréales', 'Légumineuses', 'Légumes', 'Fruits',
                        'Oléagineux et graines', 'Matières grasses', 'Pains et assimilés', 'Alternatives végétales', 'Divers'
                      ].map(o => `<option value="${o}">${o}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Macro dominante</label>
                    <select
                      value={newItem.dominantMacro || 'Mixte'}
                      onChange={e => setNewItem({...newItem, dominantMacro: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      ${['Protéines', 'Glucides', 'Lipides', 'Protéines + Lipides', 'Protéines + Glucides', 'Mixte', 'Aucune'].map(o => `<option value="${o}">${o}</option>`).join('')}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Conservation</label>
                    <select
                      value={newItem.conservation || 'Frais'}
                      onChange={e => setNewItem({...newItem, conservation: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
                    >
                      ${['Frais', 'Sec', 'Surgelé', 'Conserve'].map(o => `<option value="${o}">${o}</option>`).join('')}
                    </select>
                  </div>
                </div>
              )}`;

const targetStr = `              <div className="flex justify-end space-x-3 mt-6">`;
code = code.replace(targetStr, fields + '\n' + targetStr);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Fields added to Add Modal');
