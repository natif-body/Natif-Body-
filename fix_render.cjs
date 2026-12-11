const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

code = code.replace(
    /\{filteredFoods\.length > 0 \? filteredFoods\.map\(f => \(/,
    "{filteredFoods.length > 0 ? filteredFoods.slice(0, 100).map(f => ("
);

if (!code.includes("Et {filteredFoods.length - 100} autres")) {
    code = code.replace(
        /<\/tbody>/,
        "  {filteredFoods.length > 100 && <tr><td colSpan={4} className=\"text-center text-zinc-500 py-4\">Et {filteredFoods.length - 100} autres résultats... Précisez votre recherche pour les afficher.</td></tr>}\n              </tbody>"
    );
}

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Fixed rendering limits.');
