const fs = require('fs');

function fixFile(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');

  // Fix search logic
  const searchRegex = /for\s*\(\s*const\s+w\s+of\s+sWords\s*\)\s*\{\s*if\s*\(!combined\.includes\(w\)\)\s*return\s+false;\s*\}/g;
  const newSearch = `for (const w of sWords) {
          const regex = new RegExp(\`\\\\b\${w}\`, 'i');
          if (!regex.test(combined)) return false;
        }`;
  code = code.replace(searchRegex, newSearch);

  // Fix Missing: in DietGenerator.tsx
  if (filePath.includes('DietGenerator.tsx')) {
    const missingBlockRegex = /\{\(Array\.isArray\(allowedFoods\)\s*\?\s*allowedFoods\s*:\s*\[\]\)\.map\(id\s*=>\s*\{\s*const food = foods\.find\(f\s*=>\s*f\.id === id\);\s*return \(\s*<li key=\{id\}[\s\S]*?Missing:\s*\$\{id\}[\s\S]*?<\/li>\s*\);\s*\}\)\}/g;
    
    const newMissingBlock = `{(Array.isArray(allowedFoods) ? allowedFoods : [])
                        .map(id => ({ id, food: foods.find(f => f.id === id) }))
                        .filter(({ food }) => food)
                        .map(({ id, food }) => (
                          <li key={id} className="text-sm bg-zinc-950 p-2 rounded-lg flex justify-between items-center group ">
                            <span className="text-zinc-300 truncate pr-2">{food.name}</span>
                            <button onClick={() => toggleSelection(id, 'food')} className="text-zinc-600 hover:text-red-400  transition-opacity">
                              <X className="w-4 h-4" />
                            </button>
                          </li>
                        ))}`;
    code = code.replace(missingBlockRegex, newMissingBlock);
  }

  fs.writeFileSync(filePath, code);
}

fixFile('src/components/DietGenerator.tsx');
fixFile('src/pages/BaseAliments.tsx');

console.log("Done");
