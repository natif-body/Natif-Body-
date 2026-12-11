const fs = require('fs');

let content = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

// 1. Update Title and Subtitle
content = content.replace(
  /<h2 className="text-3xl font-bold text-zinc-50 tracking-tight">Nutrition et générateur<\/h2>\s*<p className="text-zinc-400 mt-2">Gérez les bases de données et les sélections autorisées pour les plans\.<\/p>/,
  `<div className="flex justify-between items-start w-full">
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
// Fix the extra div wrapping if needed. The original has:
/*
        <div>
          <h2 ...>
          <p ...>
        </div>
*/
// The above replace will replace the h2 and p, but leaving the wrapping div. Let's fix that string:
content = content.replace(
  /<div>\s*<h2 className="text-3xl font-bold text-zinc-50 tracking-tight">Nutrition et générateur<\/h2>\s*<p className="text-zinc-400 mt-2">Gérez les bases de données et les sélections autorisées pour les plans\.<\/p>\s*<\/div>/,
  `<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold text-zinc-50 tracking-tight">Nutrition</h2>
            <p className="text-zinc-400 mt-2">Voici la base de données globale regroupant tous les aliments, plats et compléments.</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition-colors border border-zinc-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Ajouter manuellement
          </button>
        </div>`
);

// 2. Remove grid layout for sidebar
content = content.replace(
  /<div className="grid grid-cols-1 lg:grid-cols-4 gap-8">/,
  '<div className="space-y-8">'
);
content = content.replace(
  /<div className="lg:col-span-3 space-y-6">/,
  '<div className="space-y-6">'
);

// 3. Remove Sidebar completely
// The sidebar starts with: {/* Sidebar : Sélections */} or <div className="lg:col-span-1 space-y-6">
const sidebarStart = content.indexOf('{/* Sidebar : Sélections */}');
if (sidebarStart !== -1) {
  // It probably ends before the modal
  const modalStart = content.indexOf('{/* Add Modal */}');
  if (modalStart !== -1) {
    // We also need to remove the closing </div> of the grid, which should be right before modalStart.
    // Let's just do a string slice.
    content = content.slice(0, sidebarStart) + content.slice(modalStart);
  }
}

// Also remove the closing </div> of the lg:col-span-3
content = content.replace(/<\/div>\s*\{\/\* Sidebar : Sélections \*\/\}/, '{/* Sidebar : Sélections */}');


fs.writeFileSync('src/pages/BaseAliments.tsx', content);
console.log('Transform step 1 done.');
