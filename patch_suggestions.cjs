const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const suggestionsSection = `

              {/* Suggestions Rapides */}
              <div className="mb-2">
                <h3 className="text-xs font-semibold text-zinc-500 mb-2 uppercase tracking-wider flex items-center gap-1.5">
                   Suggestions rapides
                </h3>
                <div className="flex flex-wrap gap-2">
                  {['Flocons d\\'avoine', 'Oeuf entier', 'Escalope de poulet', 'Riz basmati cru', 'Pâtes au blé complet (cru)', 'Avocat', 'Skyr', 'Banane', 'Beurre de cacahuètes', 'Saumon', 'Amandes', 'Huile d\\'olive'].map(sugg => {
                     // Try to find if this food exists to toggle its ID, or just set the search bar
                     return (
                       <button
                         key={sugg}
                         onClick={() => setSearch(sugg)}
                         className="px-3 py-1.5 bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 text-xs rounded-lg transition-colors border border-zinc-700 hover:border-zinc-500"
                       >
                         + {sugg}
                       </button>
                     );
                  })}
                </div>
              </div>
`;

code = code.replace(
  '              {/* 5. Filtres et Sources */}',
  suggestionsSection + '\n              {/* 5. Filtres et Sources */}'
);

fs.writeFileSync('src/components/DietGenerator.tsx', code);
