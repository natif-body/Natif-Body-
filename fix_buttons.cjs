const fs = require('fs');
let code = fs.readFileSync('src/pages/MonExtra.tsx', 'utf8');
code = code.replace("bg-zinc-800 text-zinc-300", "bg-zinc-800 text-zinc-100");
fs.writeFileSync('src/pages/MonExtra.tsx', code);
