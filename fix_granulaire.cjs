const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const regex = /<h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-3">Verrouillage Granulaire<\/h4>[\s\S]*?<\/div>\s*<\/div>/;

code = code.replace(regex, '');
fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
console.log("Fixed granulaire");
