const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const regex = /\{\/\* Autonomie et Notes Privées \*\/\}[\s\S]*?(?=<h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Verrouillage Granulaire<\/h4>[\s\S]*?<\/div>\s*<\/div>)/;

const newCode = `{/* Autonomie et Notes Privées */}
                <div className="space-y-6">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
                    <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2 mb-2">
                      <Lock className="w-5 h-5 text-red-500" />
                      Verrouillage
                    </h3>
                    <p className="text-sm text-zinc-400 mb-6">Verrouillez les informations que l’adhérent ne doit pas pouvoir modifier.</p>
                    
                    <div className="space-y-3">
                      {[
                        { id: 'foodPreferences', label: 'Préférences alimentaires' },
                        { id: 'nutritionalTargets', label: 'Cible nutritionnelle' },
                        { id: 'lifestyle', label: 'Mode de vie et besoins' }
                      ].map((item) => {
                        const isLocked = clientSettings.locks?.[item.id] || false;
                        return (
                          <div key={item.id} className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                            <span className="text-sm font-medium text-zinc-300">{item.label}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                              <input 
                                type="checkbox" 
                                checked={isLocked}
                                onChange={(e) => {
                                  handleUpdateSettings({
                                    locks: {
                                      ...(clientSettings.locks || {}),
                                      [item.id]: e.target.checked
                                    }
                                  });
                                }}
                                className="sr-only peer" 
                              />
                              <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-red-500"></div>
                            </label>
                          </div>
                        );
                      })}
                    </div>
                  </div>`;

code = code.replace(regex, newCode);
fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
console.log("Patched autonomy in coach profile");
