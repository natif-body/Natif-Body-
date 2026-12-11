const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');
code = code.replace(
    /\| 'Alternatives végétales' \| 'Boissons végétales' \| 'Divers'/,
    "| 'Alternatives végétales' | 'Boissons végétales' | 'Produits sucrés' | 'Divers'"
);
fs.writeFileSync('src/types.ts', code);
