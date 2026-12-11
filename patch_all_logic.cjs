const fs = require('fs');

function patchFile(file) {
  let code = fs.readFileSync(file, 'utf8');

  // Patch search logic
  // The current search logic might be using `const regex = new RegExp(...)` inside a loop
  const searchRegex = /for\s*\(\s*const\s+w\s+of\s+sWords\s*\)\s*\{\s*const\s+regex\s*=\s*new\s*RegExp\(`\\\\b\$\{w\}`,\s*'i'\);\s*if\s*\(!regex\.test\(combined\)\)\s*return\s*false;\s*\}/g;
  
  const newSearchLogic = `const combinedWords = combined.split(/\\s+/);
        for (const w of sWords) {
          const match = combinedWords.some(cw => {
            if (cw.startsWith(w)) return true;
            if (w === cw + 's' || w === cw + 'x') return true;
            return false;
          });
          if (!match) return false;
        }`;
  
  code = code.replace(searchRegex, newSearchLogic);

  // Patch Advanced filter "Faible en calories"
  // Look for `f.kcal > 100` or `f.kcal > 150`
  code = code.replace(/f\.kcal > 150/g, 'f.kcal > 50');
  code = code.replace(/f\.kcal > 100/g, 'f.kcal > 50');

  fs.writeFileSync(file, code);
}

patchFile('src/components/DietGenerator.tsx');
patchFile('src/pages/BaseAliments.tsx');
console.log("Patched correctly");
