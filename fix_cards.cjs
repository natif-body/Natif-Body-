const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

const tableOld = /<table className="w-full text-sm text-left">[\s\S]*?<thead className="bg-zinc-950 text-zinc-400 font-medium">[\s\S]*?<\/thead>[\s\S]*?<tbody className="divide-y divide-zinc-800">[\s\S]*?<\/tbody>\s*<\/table>/;

const tableNew = `<table className="w-full text-sm text-left">
              <thead className="bg-zinc-950 text-zinc-400 font-medium">
                <tr>
                  <th className="px-6 py-4">Produit</th>
                  <th className="px-6 py-4">Infos Supplémentaires</th>
                  <th className="px-6 py-4 text-center">Kcal</th>
                  <th className="px-6 py-4 text-center">Protéines</th>
                  <th className="px-6 py-4 text-center">Glucides</th>
                  <th className="px-6 py-4 text-center">Lipides</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {filteredFoods.length > 0 ? filteredFoods.map(f => (
                  <tr key={f.id} className="hover:bg-zinc-950">
                    <td className="px-6 py-4 font-medium text-zinc-50">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-zinc-100">{f.name}</span>
                          {f.foodType === 'custom' && (
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">Custom</span>
                          )}
                          {f.reliability === 'verifie' && <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20" title="Vérifié">Vérifié</span>}
                          {f.reliability === 'complet' && <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20" title="Complet">Complet</span>}
                          {f.reliability === 'partiel' && <span className="text-[10px] font-bold uppercase tracking-wider bg-yellow-500/10 text-yellow-400 px-1.5 py-0.5 rounded border border-yellow-500/20" title="Partiel">Partiel</span>}
                          {f.reliability === 'a_verifier' && <span className="text-[10px] font-bold uppercase tracking-wider bg-orange-500/10 text-orange-400 px-1.5 py-0.5 rounded border border-orange-500/20" title="À vérifier">À vérifier</span>}
                          {f.reliability === 'communautaire' && <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded border border-purple-500/20" title="Communautaire">Communauté</span>}
                        </div>
                        <div className="text-xs text-zinc-500 flex items-center gap-2 flex-wrap">
                          {f.brand && <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300">Marque: {f.brand}</span>}
                          {f.shop && <span className="bg-zinc-800 px-1.5 py-0.5 rounded text-zinc-300">Enseigne: {f.shop}</span>}
                          {f.barcode && <span>EAN: {f.barcode}</span>}
                          {f.nutriScore && <span className={\`font-bold \${f.nutriScore==='A' ? 'text-emerald-500' : f.nutriScore==='B' ? 'text-green-500' : f.nutriScore==='C' ? 'text-yellow-500' : f.nutriScore==='D' ? 'text-orange-500' : 'text-red-500'}\`}>Nutri-Score {f.nutriScore}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-zinc-400 text-xs">
                      <div className="flex flex-col gap-1">
                        <div>{f.family || "-"}</div>
                        {f.labels && f.labels.length > 0 && (
                          <div className="flex gap-1 flex-wrap mt-1">
                            {f.labels.map(l => <span key={l} className="bg-zinc-800/50 text-zinc-400 px-1.5 py-0.5 rounded-full text-[10px] border border-zinc-700/50">{l}</span>)}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-zinc-300">{f.kcal} <span className="text-[10px] text-zinc-500 block font-normal">/ {f.unit}</span></td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-medium">{f.protein}g</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-medium">{f.carbs}g</span>
                        {f.sugar !== undefined && <span className="text-[10px] text-zinc-500">dont {f.sugar}g</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-medium">{f.fat}g</span>
                        {f.saturatedFat !== undefined && <span className="text-[10px] text-zinc-500">dont {f.saturatedFat}g</span>}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => deleteFood(f.id)} className="p-2 text-red-500/50 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={7} className="px-6 py-8 text-center text-zinc-500">Aucun aliment trouvé. Modifiez vos filtres ou effectuez une recherche !</td></tr>
                )}
              </tbody>
            </table>`;

code = code.replace(tableOld, tableNew);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
