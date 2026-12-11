const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const regex = /<h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2 mb-2">\s*<Lock className="w-5 h-5 text-red-500" \/>\s*Verrouillage\s*<\/h3>/;

const newCode = `<h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2 mb-4">
                      <Lock className="w-5 h-5 text-red-500" />
                      Niveau d'Autonomie
                    </h3>
                    <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-2">Verrouillage</h4>`;

code = code.replace(regex, newCode);
fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
console.log("Fixed title");
