const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

// Replace {tab !== 'sup' && ( ... )}
code = code.replace(
  /\{tab !== 'sup' && \(\s*<>\s*(<div>\s*<label className="block text-sm font-medium text-zinc-400 mb-1">Protéines \(g\)<\/label>[\s\S]*?)<\/>\s*\)\}/,
  '$1'
);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Patched BaseAliments add modal');
