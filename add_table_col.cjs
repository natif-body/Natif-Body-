const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
  '<th className="px-6 py-4">Aliment</th>',
  '<th className="px-6 py-4">Aliment</th>\\n                  <th className="px-6 py-4">Famille</th>'
);

code = code.replace(
  '<td className="px-6 py-4 font-medium text-zinc-50">{f.name}</td>',
  '<td className="px-6 py-4 font-medium text-zinc-50">{f.name}</td>\\n                    <td className="px-6 py-4 text-zinc-400">{f.family || "-"}</td>'
);

// We need to be careful with colSpan for the empty state
code = code.replace(
  '<td colSpan={6} className="px-6 py-8 text-center text-zinc-500">Aucun aliment trouvé.',
  '<td colSpan={7} className="px-6 py-8 text-center text-zinc-500">Aucun aliment trouvé.'
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Added table column');
