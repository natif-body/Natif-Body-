const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  /<td className="px-6 py-4 font-medium text-zinc-50">\{f\.name\}<\/td>/,
  `<td className="px-6 py-4 font-medium text-zinc-50">
                      <div className="flex items-center gap-2">
                        {f.name}
                        {f.foodType === 'custom' && (
                          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">Marque</span>
                        )}
                      </div>
                    </td>`
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched BaseAliments badge');
