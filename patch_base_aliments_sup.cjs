const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  /<th className="px-6 py-4">Kcal<\/th>\s*<th className="px-6 py-4">Dose \/ Unité<\/th>/,
  '<th className="px-6 py-4">Kcal</th>\n                  <th className="px-6 py-4">Protéines</th>\n                  <th className="px-6 py-4">Glucides</th>\n                  <th className="px-6 py-4">Lipides</th>\n                  <th className="px-6 py-4">Dose / Unité</th>'
);

code = code.replace(
  /<td className="px-6 py-4">{s\.kcal}<\/td>\s*<td className="px-6 py-4 text-zinc-400">{s\.dose}<\/td>/g,
  '<td className="px-6 py-4">{s.kcal}</td>\n                    <td className="px-6 py-4">{s.protein !== undefined ? `${s.protein}g` : "-"}</td>\n                    <td className="px-6 py-4">{s.carbs !== undefined ? `${s.carbs}g` : "-"}</td>\n                    <td className="px-6 py-4">{s.fat !== undefined ? `${s.fat}g` : "-"}</td>\n                    <td className="px-6 py-4 text-zinc-400">{s.dose}</td>'
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched BaseAliments sup table');
