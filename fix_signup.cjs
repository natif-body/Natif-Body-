const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

// Replace Step 4 UI
const regexToRemove = /<div>\s*<label className="block text-sm mb-1 text-zinc-400">Aliments non appréciés[\s\S]*?<\/div>\s*<\/div>/;
code = code.replace(regexToRemove, "");

const favRegexOld = /<label className="block text-sm mb-1 text-zinc-400">Aliments préférés \(ce que vous adorez manger\)<\/label>\s*<select onChange=\{e => \{ if \(e\.target\.value && !favoriteFoods\.includes\(e\.target\.value\)\) setFavoriteFoods\(\[\.\.\.favoriteFoods, e\.target\.value\]\) \}\} className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 mb-2 text-zinc-100">\s*<option value="">\+ Ajouter un aliment favori<\/option>\s*\{foods\.map\(f => <option key=\{f\.id\} value=\{f\.id\}>\{f\.name\}<\/option>\)\}\s*<\/select>/;

const favRegexNew = `<label className="block text-sm mb-1 text-zinc-400">Aliments préférés (Max 5)</label>
                <select onChange={e => { 
                  if (e.target.value && !favoriteFoods.includes(e.target.value)) {
                    if (favoriteFoods.length >= 5) {
                      alert('Vous ne pouvez pas ajouter plus de 5 aliments préférés.');
                      return;
                    }
                    setFavoriteFoods([...favoriteFoods, e.target.value]);
                  } 
                }} className="w-full bg-zinc-950 border border-zinc-700 rounded p-2 mb-2 text-zinc-100">
                  <option value="">+ Ajouter un aliment favori</option>
                  {foods.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>`;

code = code.replace(favRegexOld, favRegexNew);

// Adjust handleNext logic for step 4
const handleNextOld = /if \(step === 4\) \{\s*\/\/ Transition to foods: uncheck excluded\s*const newSelected = selectedFoods\.filter\(id => \{\s*if \(dislikedFoods\.includes\(id\)\) return false;\s*const food = foods\.find\(f => f\.id === id\);\s*if \(!food\) return false;\s*const \{ excluded \} = isFoodExcluded\(food, dietaryExclusions\);\s*if \(excluded\) return false;\s*return true;\s*\}\);\s*setSelectedFoods\(newSelected\);\s*\}/;

const handleNextNew = `if (step === 4) {
      // Transition to foods: uncheck excluded
      const newSelected = selectedFoods.filter(id => {
        const food = foods.find(f => f.id === id);
        if (!food) return false;
        const { excluded } = isFoodExcluded(food, dietaryExclusions);
        if (excluded) return false;
        return true;
      });
      setSelectedFoods(newSelected);
    }`;

code = code.replace(handleNextOld, handleNextNew);

// Adjust final settings
code = code.replace(/favoriteFoods, dislikedFoods, dietaryExclusions,/, "favoriteFoods, dietaryExclusions,");

// Adjust step 5 UI 
const step5UIOld = /const isDisliked = dislikedFoods\.includes\(f\.id\);\s*const isDisabled = excluded;\s*return \([\s\S]*?<div className="text-sm font-medium text-zinc-200 truncate" title=\{f\.name\}>\{f\.name\}<\/div>\s*\{isDisabled \? \(\s*<div className="text-\[10px\] text-red-400 mt-0\.5 leading-tight">Non sélectionnable : \{reason\}<\/div>\s*\) : isDisliked \? \([\s\S]*?\)\s*<\/label>\s*\);/g;

code = code.replace(step5UIOld, (match) => {
    return `const isDisabled = excluded;
                          return (
                            <label key={f.id} className={\`flex items-start p-2 rounded-lg \${isDisabled ? 'opacity-50 cursor-not-allowed bg-zinc-950' : 'hover:bg-zinc-900 cursor-pointer'} transition-colors\`}>
                              <input 
                                type="checkbox" 
                                disabled={isDisabled}
                                checked={isDisabled ? false : selectedFoods.includes(f.id)}
                                onChange={() => {
                                  if (isDisabled) return;
                                  if (selectedFoods.includes(f.id)) setSelectedFoods(selectedFoods.filter(id => id !== f.id));
                                  else setSelectedFoods([...selectedFoods, f.id]);
                                }}
                                className="mr-3 w-4 h-4 rounded bg-zinc-900 border-zinc-700 text-emerald-600 focus:ring-emerald-600 disabled:opacity-50 mt-0.5 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-zinc-200 truncate" title={f.name}>{f.name}</div>
                                {isDisabled && (
                                  <div className="text-[10px] text-red-400 mt-0.5 leading-tight">Non sélectionnable : {reason}</div>
                                )}
                              </div>
                            </label>
                          );`;
});

// Remove dislikedFoods state entirely just to be clean
code = code.replace(/const \[dislikedFoods, setDislikedFoods\] = useState<string\[\]>\(\[\]\);\n/, "");

fs.writeFileSync('src/pages/SignupWizard.tsx', code);
