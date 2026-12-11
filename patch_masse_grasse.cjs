const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const regex = /<label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">Masse Grasse \(%\)<\/label>\s*<input\s*type="number" step="0\.1"\s*value=\{clientSettings\.bodyFatPercent \|\| ''\}\s*onChange=\{\(e\) => handleUpdateSettings\(\{ bodyFatPercent: Number\(e\.target\.value\) \}\)\}\s*placeholder="Ex: 15%"\s*className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"\s*\/>/;

const newCode = `<div className="flex items-center justify-between mb-2">
                          <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider">Masse Grasse (%)</label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input 
                              type="checkbox"
                              checked={clientSettings.bodyFatUnknown || false}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  handleUpdateSettings({ bodyFatUnknown: true, bodyFatPercent: undefined });
                                } else {
                                  handleUpdateSettings({ bodyFatUnknown: false });
                                }
                              }}
                              className="w-3 h-3 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-900"
                            />
                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Inconnue</span>
                          </label>
                        </div>
                        <input 
                          type="number" step="0.1"
                          value={clientSettings.bodyFatPercent || ''}
                          disabled={clientSettings.bodyFatUnknown}
                          onChange={(e) => handleUpdateSettings({ bodyFatPercent: Number(e.target.value) })}
                          placeholder={clientSettings.bodyFatUnknown ? "Non renseignée" : "Ex: 15%"}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-100 text-base font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        />`;

code = code.replace(regex, newCode);
fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
console.log("Patched Masse Grasse");
