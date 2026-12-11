const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const regex = /<ul className="space-y-2 max-h-\[300px\] overflow-y-auto pr-1">\s*\{foods\.filter.*?\}\s*<\/ul>/s;

const replacement = `<ul className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                      {allowedFoods.map(id => {
                        const food = foods.find(f => f.id === id);
                        return (
                          <li key={id} className="text-sm bg-zinc-950 p-2 rounded-lg flex justify-between items-center group border border-red-500">
                            <span className="text-zinc-300 truncate pr-2">{food ? food.name : \`Missing: \${id}\`}</span>
                            <button onClick={() => toggleSelection(id, 'food')} className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                              <X className="w-4 h-4" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/DietGenerator.tsx', code);
