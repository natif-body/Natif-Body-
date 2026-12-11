const fs = require('fs');

// 1. Update types.ts to add 'Boissons végétales'
let typesCode = fs.readFileSync('src/types.ts', 'utf8');
typesCode = typesCode.replace(
    /\| 'Alternatives végétales' \| 'Divers'/,
    "| 'Alternatives végétales' | 'Boissons végétales' | 'Divers'"
);
fs.writeFileSync('src/types.ts', typesCode);

// 2. Fix foodsDB.ts incorrect families
let dbCode = fs.readFileSync('src/data/foodsDB.ts', 'utf8');
dbCode = dbCode.replace(/"family": "Viande rouge"/g, '"family": "Viandes rouges"');
dbCode = dbCode.replace(/"family": "Viande blanche"/g, '"family": "Viandes blanches"');
dbCode = dbCode.replace(/"family": "Féculents"/g, '"family": "Féculents et céréales"');
fs.writeFileSync('src/data/foodsDB.ts', dbCode);

