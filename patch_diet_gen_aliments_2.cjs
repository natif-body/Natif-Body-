const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const regex = /\{foods\.filter\(f => allowedFoods\.includes\(f\.id\)\)\.map\(f => \([\s\S]*?\}\)\}/;

const replacement = `{allowedFoods.map(foodId => {
                        const f = foods.find(x => x.id === foodId);
                        const displayName = f ? f.name : \`Unknown (\${foodId})\`;
                        return (
                        <li key={foodId} className="text-sm bg-zinc-950 p-2 rounded-lg flex justify-between items-center group">
                          <span className="text-zinc-300 truncate pr-2">{displayName}</span>
                          <button onClick={() => toggleSelection(foodId, 'food')} className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      )
                      })}`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/DietGenerator.tsx', code);
