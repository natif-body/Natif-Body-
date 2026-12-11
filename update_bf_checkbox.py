import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

bf_old = """                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1 flex justify-between">
                          <span>Masse grasse (%)</span>
                          <span className="text-[10px] text-zinc-500">{settings.bodyFatPercent === undefined || settings.bodyFatPercent === null ? '(Inconnu)' : ''}</span>
                        </label>
                        <input 
                          type="number" 
                          value={settings.bodyFatPercent || ''}
                          onChange={(e) => updateSettings({ bodyFatPercent: e.target.value ? Number(e.target.value) : undefined as any })}
                          placeholder={settings.bodyFatPercent === undefined || settings.bodyFatPercent === null ? 'Inconnu' : ''}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>"""

bf_new = """                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-xs text-zinc-500 font-medium">Masse grasse (%)</label>
                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input 
                              type="checkbox" 
                              checked={settings.bodyFatPercent === undefined || settings.bodyFatPercent === null}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  updateSettings({ bodyFatPercent: undefined as any });
                                } else {
                                  updateSettings({ bodyFatPercent: 15 });
                                }
                              }}
                              className="rounded border-zinc-700 text-emerald-600 focus:ring-emerald-600 bg-zinc-900 w-3 h-3"
                            />
                            <span className="text-[10px] text-zinc-400">Inconnu</span>
                          </label>
                        </div>
                        <input 
                          type="number" step="0.1"
                          value={settings.bodyFatPercent || ''}
                          disabled={settings.bodyFatPercent === undefined || settings.bodyFatPercent === null}
                          onChange={(e) => updateSettings({ bodyFatPercent: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          placeholder={settings.bodyFatPercent === undefined || settings.bodyFatPercent === null ? "Non renseigné" : ""}
                        />
                      </div>"""

content = content.replace(bf_old, bf_new)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
print("Updated ClientProfile body fat checkbox")
