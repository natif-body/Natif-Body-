const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

// The new logic requires updating the filters.
// Since the user wants a full DB experience (like Yazio/MyFitnessPal), we need rich filters.

const newFiltersState = `
  const [tab, setTab] = useState<'foods' | 'pmm' | 'sup'>('foods');
  const [search, setSearch] = useState('');
  
  // Advanced filters for foods
  const [brandFilter, setBrandFilter] = useState('');
  const [shopFilter, setShopFilter] = useState('');
  const [familyFilter, setFamilyFilter] = useState('Tous');
  const [typeFilter, setTypeFilter] = useState('Tous');
  const [macroFilter, setMacroFilter] = useState('Toutes');
  
  const [nutritionFilters, setNutritionFilters] = useState({
    minProtein: '',
    maxKcal: '',
    maxSugar: '',
    maxFat: ''
  });
  
  const [preferencesFilter, setPreferencesFilter] = useState<string[]>([]);
  
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
`;

code = code.replace(/const \[tab, setTab\] = useState.*?\n[\s\S]*?const \[macroFilter, setMacroFilter\] = useState\('Toutes'\);/, newFiltersState);

// Replace filteredFoods logic
const newFilteredFoodsLogic = `
  const filteredFoods = foods.filter(f => {
    if (f.family === 'Compléments') return false;
    
    // 1. Smart Search (Name, Brand, Shop, Barcode)
    const normalizedSearch = search.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
    const fName = f.name?.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "") || "";
    const fSearchName = f.searchName?.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "") || "";
    const fBrand = f.brand?.toLowerCase() || "";
    const fShop = f.shop?.toLowerCase() || "";
    const fBarcode = f.barcode || "";
    
    const matchSearch = search === '' || 
      fName.includes(normalizedSearch) || 
      fSearchName.includes(normalizedSearch) || 
      fBrand.includes(normalizedSearch) || 
      fShop.includes(normalizedSearch) || 
      fBarcode.includes(normalizedSearch);

    // 2. Filters
    const matchFamily = familyFilter === 'Tous' || f.family === familyFilter;
    const matchMacro = macroFilter === 'Toutes' || f.dominantMacro === macroFilter;
    const matchType = typeFilter === 'Tous' || (typeFilter === 'Génériques' ? f.foodType !== 'custom' : f.foodType === 'custom');
    const matchBrand = brandFilter === '' || fBrand.includes(brandFilter.toLowerCase());
    const matchShop = shopFilter === '' || fShop.includes(shopFilter.toLowerCase());
    
    // 3. Nutrition Filters
    let matchNutrition = true;
    if (nutritionFilters.minProtein && f.protein < parseFloat(nutritionFilters.minProtein)) matchNutrition = false;
    if (nutritionFilters.maxKcal && f.kcal > parseFloat(nutritionFilters.maxKcal)) matchNutrition = false;
    if (nutritionFilters.maxSugar && (f.sugar === undefined || f.sugar > parseFloat(nutritionFilters.maxSugar))) matchNutrition = false;
    if (nutritionFilters.maxFat && f.fat > parseFloat(nutritionFilters.maxFat)) matchNutrition = false;

    // 4. Preferences
    let matchPreferences = true;
    if (preferencesFilter.length > 0) {
      if (!f.labels) {
        matchPreferences = false;
      } else {
        const labelsUpper = f.labels.map(l => l.toUpperCase());
        for (const pref of preferencesFilter) {
          if (!labelsUpper.includes(pref.toUpperCase())) {
            matchPreferences = false;
            break;
          }
        }
      }
    }

    return matchSearch && matchFamily && matchMacro && matchType && matchBrand && matchShop && matchNutrition && matchPreferences;
  });
`;

code = code.replace(/const filteredFoods = foods\.filter\([\s\S]*?return matchSearch && matchFamily && matchMacro && matchType;\s*}\);/, newFilteredFoodsLogic);

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
