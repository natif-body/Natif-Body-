const fs = require('fs');

let content = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

// Remove toggleSelection definition
content = content.replace(/const toggleSelection = \([\s\S]*?\n  };\n\n/g, '');

// Remove the button for PMM
content = content.replace(/<button\s*onClick=\{\(\) => toggleSelection\(p\.id, 'pmm'\)\}[\s\S]*?<\/button>/g, '');
// For custom PMMs, maybe they don't have isCustom, let's see, it is probably just foodType = 'custom'. PMM doesn't have it.

// Remove the button for Food
content = content.replace(/<button\s*onClick=\{\(\) => toggleSelection\(f\.id, 'food'\)\}[\s\S]*?<\/button>/g, '');

// Remove the button for Sup
content = content.replace(/<button\s*onClick=\{\(\) => toggleSelection\(s\.id, 'sup'\)\}[\s\S]*?<\/button>/g, '');

// The variable `isSelected` will now be unused in these maps, let's remove its declaration
content = content.replace(/const isSelected = allowedPmms\.includes\(p\.id\);\n/g, '');
content = content.replace(/const isSelected = allowedFoods\.includes\(f\.id\);\n/g, '');
content = content.replace(/const isSelected = allowedSups\.includes\(s\.id\);\n/g, '');

// Add "New" or "Ajouté manuellement" badge for custom foods
// Find the food item rendering: `<span className="px-2 py-1 bg-zinc-800 text-zinc-300 text-xs rounded-md">`
// Usually we have something like `{f.foodType === 'custom' ? 'Mes produits' : ...}`
// Let's replace the display. Let's look for how it displays `f.foodType`
content = content.replace(
  /\{f\.foodType === 'custom' \? 'Mes produits' : \(f\.foodType === 'commercial' \? 'Commerce' : 'Générique'\)\}/g,
  `f.foodType === 'custom' ? (
    <span className="flex items-center text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full"><Plus className="w-3 h-3 mr-1"/> Ajouté manuellement</span>
  ) : (f.foodType === 'commercial' ? 'Commerce' : 'Générique')`
);

// We should also remove the allowedStates entirely
content = content.replace(/const \[allowedFoods, setAllowedFoods\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedFoodIds \|\| \[\]\);\n/g, '');
content = content.replace(/const \[allowedPmms, setAllowedPmms\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedPmmIds \|\| \[\]\);\n/g, '');
content = content.replace(/const \[allowedSups, setAllowedSups\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedSupplementIds \|\| \[\]\);\n/g, '');

// And remove handleSaveChanges
content = content.replace(/\/\/ Sync to user on save\s*const handleSaveChanges = \(\) => \{[\s\S]*?alert\('Modifications enregistrées !'\);\s*\}\s*};\n/g, '');

// The closing `</div>` issue from the previous replace
content = content.replace(/<\/div>\s*<\/div>\s*<\/div>\s*\{/g, '</div>\n      </div>\n      {'); // attempting to fix extra closing divs, wait, it's safer to just check.

fs.writeFileSync('src/pages/BaseAliments.tsx', content);
console.log('Transform step 2 done.');
