const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

const familyFilterOptions = [
  'Tous',
  'Viandes blanches',
  'Viandes rouges',
  'Poissons maigres',
  'Poissons gras',
  'Fruits de mer',
  'Œufs',
  'Produits laitiers',
  'Féculents et céréales',
  'Légumineuses',
  'Légumes',
  'Fruits',
  'Oléagineux et graines',
  'Matières grasses',
  'Pains et assimilés',
  'Alternatives végétales',
  'Divers'
];

const macroFilterOptions = [
  'Toutes',
  'Protéines',
  'Glucides',
  'Lipides',
  'Protéines + Lipides',
  'Protéines + Glucides',
  'Mixte',
  'Aucune'
];

if (!code.includes('familyFilter')) {
  // Add state for filters
  code = code.replace(
    "const [search, setSearch] = useState('');",
    `const [search, setSearch] = useState('');
  const [familyFilter, setFamilyFilter] = useState('Tous');
  const [macroFilter, setMacroFilter] = useState('Toutes');`
  );

  // Update filteredFoods
  code = code.replace(
    "const filteredFoods = foods.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));",
    `const filteredFoods = foods.filter(f => {
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase());
    const matchFamily = familyFilter === 'Tous' || f.family === familyFilter;
    const matchMacro = macroFilter === 'Toutes' || f.dominantMacro === macroFilter;
    return matchSearch && matchFamily && matchMacro;
  });`
  );

  // Insert filters UI
  const searchBarEnd = `        <div className="p-4 border-b border-zinc-800 flex items-center">
          <Search className="w-5 h-5 text-zinc-500 mr-3" />
          <input 
            type="text"
            placeholder={\`Rechercher un \${tab === 'foods' ? 'aliment' : (tab === 'pmm' ? 'plat' : 'complément')} existant dans MA base...\`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-zinc-100 placeholder-zinc-500 flex-1 outline-none text-sm"
          />
        </div>`;
        
  const filtersUI = `
        {tab === 'foods' && (
          <div className="p-4 border-b border-zinc-800 bg-zinc-900/50 flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-400 mb-1">Filtrer par famille</label>
              <select 
                value={familyFilter}
                onChange={(e) => setFamilyFilter(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500 transition-colors"
              >
                ${familyFilterOptions.map(o => `<option value="${o}">${o}</option>`).join('\n                ')}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-zinc-400 mb-1">Dominante nutritionnelle</label>
              <select 
                value={macroFilter}
                onChange={(e) => setMacroFilter(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-300 focus:outline-none focus:border-emerald-500 transition-colors"
              >
                ${macroFilterOptions.map(o => `<option value="${o}">${o}</option>`).join('\n                ')}
              </select>
            </div>
          </div>
        )}`;

  code = code.replace(searchBarEnd, searchBarEnd + filtersUI);
}

// Ensure the new items also have family, dominantMacro, conservation state for adding manually.
// First, update NewItem state:
if (!code.includes('family:')) {
  code = code.replace(
    `const [newItem, setNewItem] = useState({
    name: '',
    kcal: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    unit: '100g'
  });`,
    `const [newItem, setNewItem] = useState({
    name: '',
    kcal: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    unit: '100g',
    family: 'Divers',
    dominantMacro: 'Mixte',
    conservation: 'Sec'
  });`
  );
  
  code = code.replace(
    "unit: currentTab === 'foods' ? '100g' : (currentTab === 'pmm' ? '1 kg' : '3 capsules/jour')",
    "unit: currentTab === 'foods' ? '100g' : (currentTab === 'pmm' ? '1 kg' : '3 capsules/jour'), family: 'Divers', dominantMacro: 'Mixte', conservation: 'Sec'"
  );

  code = code.replace(
    "unit: newItem.unit as any",
    "unit: newItem.unit as any,\n        family: newItem.family as any,\n        dominantMacro: newItem.dominantMacro as any,\n        conservation: newItem.conservation as any"
  );
}

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
console.log('Filters added to BaseAliments');
