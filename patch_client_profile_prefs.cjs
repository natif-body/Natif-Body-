const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const startIndex = code.indexOf('<h3 className="text-lg font-bold text-zinc-50 mb-4">Questionnaire & Préférences Client</h3>');
const endIndex = code.indexOf('<h3 className="text-lg font-bold text-zinc-50 mb-4">Niveau d\'Autonomie & Permissions</h3>', startIndex);

if (startIndex !== -1 && endIndex !== -1) {
  // We need to keep the closing div for the section above before the new h3
  
  const newSection = `<h3 className="text-lg font-bold text-zinc-50 mb-4">Questionnaire & Préférences Client</h3>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    
                    {/* 1. Repas souhaités */}
                    <div>
                      <label className="block text-xs text-zinc-500 font-medium mb-2">Repas souhaités</label>
                      <div className="flex gap-4 mb-4">
                        {['petit_dejeuner', 'dejeuner', 'diner'].map(meal => {
                          const label = meal === 'petit_dejeuner' ? 'Petit-déjeuner' : meal === 'dejeuner' ? 'Déjeuner' : 'Dîner';
                          const isChecked = (settings.desiredMeals || ['petit_dejeuner', 'dejeuner', 'diner']).includes(meal);
                          return (
                            <label key={meal} className="flex items-center space-x-2 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={(e) => {
                                  const current = settings.desiredMeals || ['petit_dejeuner', 'dejeuner', 'diner'];
                                  let newDesired;
                                  if (e.target.checked) {
                                    newDesired = [...current, meal];
                                  } else {
                                    newDesired = current.filter(m => m !== meal);
                                  }
                                  updateSettings({ desiredMeals: newDesired });
                                  showToast();
                                }}
                                className="rounded border-zinc-700 text-emerald-600 focus:ring-emerald-600 bg-zinc-900"
                              />
                              <span className="text-sm text-zinc-400">{label}</span>
                            </label>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Nombre de collations</label>
                          <select 
                            value={settings.snacksCount !== undefined ? settings.snacksCount : 1}
                            onChange={(e) => { updateSettings({ snacksCount: Number(e.target.value) }); showToast(); }}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          >
                            <option value="0">0</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* 2. Préférence alimentaire */}
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Vous êtes plutôt :</label>
                        <select 
                          value={settings.tastePreference || 'les_deux'}
                          onChange={(e) => { updateSettings({ tastePreference: e.target.value as any }); showToast(); }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="salé">Salé</option>
                          <option value="sucré">Sucré</option>
                          <option value="les_deux">Les deux</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Petit-déjeuner préféré :</label>
                        <select 
                          value={settings.breakfastPreference || 'salé'}
                          onChange={(e) => { updateSettings({ breakfastPreference: e.target.value as any }); showToast(); }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="salé">Salé</option>
                          <option value="sucré">Sucré</option>
                          <option value="aucun">Pas de petit-déjeuner</option>
                        </select>
                      </div>

                      {/* 3. Desserts */}
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Souhaitez-vous des desserts ?</label>
                        <select 
                          value={settings.dessertPreference || 'parfois'}
                          onChange={(e) => { updateSettings({ dessertPreference: e.target.value as any }); showToast(); }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="oui">Oui</option>
                          <option value="parfois">De temps en temps</option>
                          <option value="non">Non</option>
                        </select>
                      </div>

                      {/* 4. Organisation des repas */}
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Vous préférez :</label>
                        <select 
                          value={settings.mealStructure || 'equilibres'}
                          onChange={(e) => { updateSettings({ mealStructure: e.target.value as any }); showToast(); }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="gros_repas">Gros repas, peu de collations</option>
                          <option value="equilibres">Repas équilibrés sur la journée</option>
                          <option value="petits_repas">Petits repas + collations</option>
                        </select>
                      </div>
                    </div>

                    {/* 5. Préférences personnelles */}
                    <div>
                      <label className="block text-xs text-zinc-500 font-medium mb-2">Aliments préférés</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(settings.favoriteFoods || []).map(id => {
                          const food = foods.find(item => item.id === id);
                          return (
                            <span key={id} className="bg-emerald-950/50 text-emerald-400 px-2 py-1 rounded text-xs flex items-center border border-emerald-900/50">
                              {food?.name || id}
                              <button 
                                onClick={() => {
                                  updateSettings({ favoriteFoods: settings.favoriteFoods?.filter(i => i !== id) });
                                  showToast();
                                }}
                                className="ml-2 hover:text-emerald-300 font-bold"
                              >×</button>
                            </span>
                          );
                        })}
                      </div>
                      <select 
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            const current = settings.favoriteFoods || [];
                            if (!current.includes(e.target.value)) {
                              updateSettings({ favoriteFoods: [...current, e.target.value] });
                              showToast();
                            }
                          }
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500 mb-4"
                      >
                        <option value="">+ Ajouter un aliment préféré</option>
                        {foods.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                      </select>

                      <label className="block text-xs text-zinc-500 font-medium mb-2">Aliments non appréciés</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {(settings.dislikedFoods || []).map(id => {
                          const food = foods.find(item => item.id === id);
                          return (
                            <span key={id} className="bg-red-950/50 text-red-400 px-2 py-1 rounded text-xs flex items-center border border-red-900/50">
                              {food?.name || id}
                              <button 
                                onClick={() => {
                                  updateSettings({ dislikedFoods: settings.dislikedFoods?.filter(i => i !== id) });
                                  showToast();
                                }}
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
                            const current = settings.dislikedFoods || [];
                            if (!current.includes(e.target.value)) {
                              updateSettings({ dislikedFoods: [...current, e.target.value] });
                              showToast();
                            }
                          }
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="">+ Ajouter un aliment non apprécié</option>
                        {foods.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  `;

  const realEndIndex = code.indexOf('<div>', endIndex - 50);

  code = code.substring(0, startIndex) + newSection + code.substring(endIndex);
  fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
  console.log('Patched ClientProfile.tsx');
} else {
  console.log('Failed to find start/end bounds');
}
