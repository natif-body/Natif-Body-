const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

code = code.replace(
  /<span className="text-sm font-medium text-zinc-200">\{f\.name\}<\/span>/,
  `<div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-zinc-200">{f.name}</span>
                      {f.foodType === 'custom' && (
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20">Marque</span>
                      )}
                    </div>`
);

fs.writeFileSync('src/components/DietGenerator.tsx', code);
console.log('Patched DietGenerator badge');
