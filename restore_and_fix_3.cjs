const fs = require('fs');

let content = fs.readFileSync('base_aliments_copy.txt', 'utf8');

// 1. Title
content = content.replace(
  /<div>\s*<h2 className="text-3xl font-bold text-zinc-50 tracking-tight">Nutrition et générateur<\/h2>\s*<p className="text-zinc-400 mt-2">Gérez les bases de données et les sélections autorisées pour les plans\.<\/p>\s*<\/div>/,
  `<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full">
          <div>
            <h2 className="text-3xl font-bold text-zinc-50 tracking-tight">Nutrition</h2>
            <p className="text-zinc-400 mt-2">Voici la base de données globale regroupant tous les aliments, plats et compléments.</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors shadow-lg shadow-emerald-900/20"
          >
            <Plus className="w-5 h-5 mr-2" />
            Ajouter manuellement
          </button>
        </div>`
);

// 2. Layout Grid
content = content.replace(
  /<div className="grid grid-cols-1 lg:grid-cols-4 gap-8">/,
  '<div className="space-y-8">'
);
content = content.replace(
  /<div className="lg:col-span-3 space-y-6">/,
  '<div className="space-y-6">'
);

// 3. Remove allowed states
content = content.replace(/const \[allowedFoods, setAllowedFoods\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedFoodIds \|\| \[\]\);\n/g, '');
content = content.replace(/const \[allowedPmms, setAllowedPmms\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedPmmIds \|\| \[\]\);\n/g, '');
content = content.replace(/const \[allowedSups, setAllowedSups\] = useState<string\[\]>\(currentUser\?\.settings\?\.allowedSupplementIds \|\| \[\]\);\n/g, '');

// 4. Remove handleSaveChanges
content = content.replace(/\/\/ Sync to user on save\s*const handleSaveChanges = \(\) => \{[\s\S]*?alert\('Modifications enregistrées !'\);\s*\}\s*};\n/g, '');

// 5. Remove getSelectedFoodsDetails
content = content.replace(/\/\/ Selected grouped foods[\s\S]*?const selectedFoodsGrouped = getSelectedFoodsDetails\(\);\n/g, '');
content = content.replace(/const getSelectedFoodsDetails = \(\) => \{[\s\S]*?return grouped;\n\s*\};\n/g, '');

// 6. Remove toggleSelection
content = content.replace(/const toggleSelection = \([\s\S]*?\n  };\n\n/g, '');

// 7. Clean up cards UI
// Remove PMM button
content = content.replace(/<button \s*onClick=\{\(\) => toggleSelection\(p\.id, 'pmm'\)\}[\s\S]*?<\/button>/g, '');
// Remove Food button
content = content.replace(/<button \s*onClick=\{\(\) => toggleSelection\(f\.id, 'food'\)\}[\s\S]*?<\/button>/g, '');
// Remove Sup button
content = content.replace(/<button \s*onClick=\{\(\) => toggleSelection\(s\.id, 'sup'\)\}[\s\S]*?<\/button>/g, '');

// Remove isSelected variables
content = content.replace(/const isSelected = allowedPmms\.includes\(p\.id\);\n/g, '');
content = content.replace(/const isSelected = allowedFoods\.includes\(f\.id\);\n/g, '');
content = content.replace(/const isSelected = allowedSups\.includes\(s\.id\);\n/g, '');

// Clean up isSelected from rendering classes
content = content.replace(/\$\{isSelected \? 'bg-emerald-500\/10 border-emerald-500\/30' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'\}/g, 'bg-zinc-900 border-zinc-800 hover:border-zinc-700');
content = content.replace(/\$\{[\s]*isSelected \? 'bg-emerald-500\/5 border-emerald-500\/30 shadow-\[inset_0_0_0_1px_rgba\(16,185,129,0\.2\)\]' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'[\s]*\}/g, 'bg-zinc-900 border-zinc-800 hover:border-zinc-700');
content = content.replace(/\$\{[\s]*isSelected \? 'bg-purple-500\/10 border-purple-500\/30' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'[\s]*\}/g, 'bg-zinc-900 border-zinc-800 hover:border-zinc-700');


// 8. Custom Badge
content = content.replace(
  /\{f\.foodType === 'custom' \? 'Mes produits' : \(f\.foodType === 'commercial' \? 'Commerce' : 'Générique'\)\}/g,
  `f.foodType === 'custom' ? (
    <span className="flex items-center text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded-full"><Plus className="w-3 h-3 mr-1"/> Ajouté manuellement</span>
  ) : (f.foodType === 'commercial' ? 'Commerce' : 'Générique')`
);

// 9. Remove Sidebar Component completely
// Search for <div className="lg:col-span-1"> and remove until {/* Add Modal */}
const sidebarStart = content.indexOf('<div className="lg:col-span-1">');
const modalStart = content.indexOf('{/* Add Modal */}');
if (sidebarStart !== -1 && modalStart !== -1) {
  content = content.slice(0, sidebarStart) + content.slice(modalStart);
}

// 10. Also remove the stray closing </div> for the lg:col-span-3 which is before the sidebar
content = content.replace(/<\/div>\s*\{\/\* Add Modal \*\/\}/, '{/* Add Modal */}');


fs.writeFileSync('src/pages/BaseAliments.tsx', content);
console.log('Restored and fixed.');
