const fs = require('fs');

const content = `import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAppContext } from '../store/AppContext';
import { Package, UtensilsCrossed, Search, Plus, Mic, Camera, Loader2, CheckCircle2, X, Trash2, Pill, Filter, Check, ShoppingBag, Store, Info, ShoppingCart } from 'lucide-react';
import { Food, PrepMyMeal, Supplement, FoodFamily } from '../types';
import { v4 as uuidv4 } from 'uuid';

const SHOP_LIST = [
  'Général', 'Toutes les enseignes', 'Auchan', 'Carrefour', 'E.Leclerc', 'Intermarché', 
  'Système U', 'Lidl', 'Aldi', 'Monoprix', 'Franprix', 'Casino', 'Picard', 'Grand Frais'
];

const FAMILY_LIST = [
  'Tout', 'Pains', 'Viandes blanches', 'Viandes rouges', 'Poissons', 'Fruits de mer', 
  'Œufs', 'Charcuteries', 'Protéines végétales', 'Produits laitiers', 'Fromages', 
  'Skyrs et fromages blancs', 'Boissons végétales', 'Féculents', 'Pâtes', 'Riz et céréales', 
  'Pommes de terre', 'Wraps', 'Légumineuses', 'Fruits', 'Légumes', 'Oléagineux', 
  'Matières grasses', 'Sauces et condiments', 'Céréales du petit-déjeuner', 
  'Biscuits et produits sucrés', 'Desserts', 'Boissons', 'Produits surgelés', 
  'Plats préparés', 'Autres'
];

const ADVANCED_FILTERS = [
  'Riche en protéines', 'Faible en calories', 'Sans sucres ajoutés', 'Sans lactose', 
  'Sans gluten', 'Vegan', 'Végétarien', 'Biologique', 'Petit-déjeuner', 'Déjeuner', 
  'Dîner', 'Collation', 'Sans cuisson', 'Prêt à consommer', 'Produits favoris', 'Produits déjà utilisés'
];

const SOURCES_LIST = ['Génériques', 'Produits du commerce', 'Mes produits personnalisés'];

const SUP_FAMILIES = [
  'Tout', 'Protéines', 'Créatine', 'Vitamines', 'Minéraux', 'Oméga-3', 
  'Hydratation', 'Pré-entraînement', 'Récupération', 'Autres'
];

export const BaseAliments: React.FC = () => {
  const { foods, prepMyMeals, supplements, currentUser, updateUser, addFood, addPrepMyMeal, addSupplement } = useAppContext();
  
  const [tab, setTab] = useState<'pmm' | 'foods' | 'sup'>('pmm');

  // Shared Filters
  const [search, setSearch] = useState('');
  
  // Foods Filters
  const [selectedShops, setSelectedShops] = useState<string[]>(['Toutes les enseignes']);
  const [selectedFamilies, setSelectedFamilies] = useState<string[]>(['Tout']);
  const [selectedAdvanced, setSelectedAdvanced] = useState<string[]>([]);
  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  
  // Sups Filters
  const [selectedSupBrands, setSelectedSupBrands] = useState<string[]>([]);
  const [selectedSupFamilies, setSelectedSupFamilies] = useState<string[]>(['Tout']);
  
  // Selections
  const [allowedFoods, setAllowedFoods] = useState<string[]>(currentUser?.settings?.allowedFoodIds || []);
  const [allowedPmms, setAllowedPmms] = useState<string[]>(currentUser?.settings?.allowedPmmIds || []);
  const [allowedSups, setAllowedSups] = useState<string[]>(currentUser?.settings?.allowedSupplementIds || []);
  
  // Voice/Add states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' });
  const [isRecording, setIsRecording] = useState(false);

  // Sync to user on save
  const handleSaveChanges = () => {
    if (currentUser) {
      updateUser(currentUser.id, {
        settings: {
          ...currentUser.settings,
          allowedFoodIds: allowedFoods,
          allowedPmmIds: allowedPmms,
          allowedSupplementIds: allowedSups,
          weightKg: currentUser.settings?.weightKg || 70,
          proteinTarget: currentUser.settings?.proteinTarget || 150,
          baseKcal: currentUser.settings?.baseKcal || 2000,
          trainingDaysPerWeek: currentUser.settings?.trainingDaysPerWeek || 3
        }
      });
      alert('Modifications enregistrées !');
    }
  };

  // Toggle helpers
  const toggleArrayItem = (array: string[], setArray: any, item: string, isExclusive: boolean = false, defaultItem: string = 'Tout') => {
    if (isExclusive && item === defaultItem) {
      setArray([defaultItem]);
      return;
    }
    
    let newArray = [...array];
    if (newArray.includes(defaultItem)) {
      newArray = newArray.filter(i => i !== defaultItem);
    }
    
    if (newArray.includes(item)) {
      newArray = newArray.filter(i => i !== item);
      if (newArray.length === 0) newArray = [defaultItem];
    } else {
      newArray.push(item);
    }
    setArray(newArray);
  };

  const removeFilter = (type: string, item: string) => {
    if (type === 'shop') toggleArrayItem(selectedShops, setSelectedShops, item, true, 'Toutes les enseignes');
    if (type === 'family') toggleArrayItem(selectedFamilies, setSelectedFamilies, item, true, 'Tout');
    if (type === 'advanced') toggleArrayItem(selectedAdvanced, setSelectedAdvanced, item);
    if (type === 'source') toggleArrayItem(selectedSources, setSelectedSources, item);
    if (type === 'supBrand') toggleArrayItem(selectedSupBrands, setSelectedSupBrands, item);
    if (type === 'supFamily') toggleArrayItem(selectedSupFamilies, setSelectedSupFamilies, item, true, 'Tout');
  };

  const clearAllFilters = () => {
    setSelectedShops(['Toutes les enseignes']);
    setSelectedFamilies(['Tout']);
    setSelectedAdvanced([]);
    setSelectedSources([]);
    setSelectedSupBrands([]);
    setSelectedSupFamilies(['Tout']);
    setSearch('');
  };

  // Filtered Foods
  const filteredFoods = useMemo(() => {
    if (tab !== 'foods') return [];
    
    return foods.filter(f => {
      if (f.family === 'Compléments') return false;

      // 1. Search
      if (search) {
        const s = search.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const name = (f.name || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const brand = (f.brand || '').toLowerCase();
        if (!name.includes(s) && !brand.includes(s) && !(f.shop || '').toLowerCase().includes(s)) return false;
      }

      // 2. Shop Logic
      // "Général" => f.foodType === 'generic'
      // Specific shop => f.shop === shop OR f.foodType === 'generic'
      if (!selectedShops.includes('Toutes les enseignes')) {
        let matchShop = false;
        if (selectedShops.includes('Général') && f.foodType === 'generic') matchShop = true;
        
        for (const shop of selectedShops) {
          if (shop !== 'Général' && (f.shop?.includes(shop) || f.foodType === 'generic')) {
            matchShop = true;
            break;
          }
        }
        if (!matchShop) return false;
      }

      // 3. Family Logic (OR)
      if (!selectedFamilies.includes('Tout')) {
        // Map old families to new requested ones if needed, or exact match
        // For simplicity, we check exact match or partial match
        const fFamily = f.family || 'Autres';
        let matchFam = false;
        for (const fam of selectedFamilies) {
          if (fFamily === fam) matchFam = true;
          // Legacy mapping support
          if (fam === 'Pains' && fFamily === 'Pains et assimilés') matchFam = true;
          if (fam === 'Poissons' && (fFamily === 'Poissons maigres' || fFamily === 'Poissons gras')) matchFam = true;
          if (fam === 'Oléagineux' && fFamily === 'Oléagineux et graines') matchFam = true;
          if (fam === 'Féculents' && fFamily === 'Féculents et céréales') matchFam = true;
        }
        if (!matchFam) return false;
      }

      // 4. Source Logic (OR)
      if (selectedSources.length > 0) {
        let matchSource = false;
        if (selectedSources.includes('Génériques') && f.foodType === 'generic') matchSource = true;
        if (selectedSources.includes('Produits du commerce') && f.foodType !== 'generic' && f.brand) matchSource = true;
        if (selectedSources.includes('Mes produits personnalisés') && f.foodType === 'custom' && !f.brand) matchSource = true;
        if (!matchSource) return false;
      }

      // 5. Advanced (AND)
      if (selectedAdvanced.length > 0) {
        for (const adv of selectedAdvanced) {
          if (adv === 'Riche en protéines' && f.protein < 15 && f.dominantMacro !== 'Protéines') return false;
          if (adv === 'Faible en calories' && f.kcal > 100) return false;
          if (adv === 'Sans sucres ajoutés' && f.sugar && f.sugar > 5) return false;
        }
      }

      return true;
    });
  }, [foods, tab, search, selectedShops, selectedFamilies, selectedAdvanced, selectedSources]);

  // Filtered Sups
  const filteredSups = useMemo(() => {
    if (tab !== 'sup') return [];
    return supplements.filter(s => {
      if (search && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
      // Note: we can add brand/family logic for sups here if properties exist
      return true;
    });
  }, [supplements, tab, search]);

  // Filtered PMM
  const filteredPmms = useMemo(() => {
    if (tab !== 'pmm') return [];
    return prepMyMeals.filter(p => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [prepMyMeals, tab, search]);

  const renderBubbles = () => {
    const bubbles = [];
    if (tab === 'foods') {
      selectedShops.forEach(s => s !== 'Toutes les enseignes' && bubbles.push({ type: 'shop', name: s }));
      selectedFamilies.forEach(f => f !== 'Tout' && bubbles.push({ type: 'family', name: f }));
      selectedSources.forEach(s => bubbles.push({ type: 'source', name: s }));
      selectedAdvanced.forEach(a => bubbles.push({ type: 'advanced', name: a }));
    } else if (tab === 'sup') {
      selectedSupBrands.forEach(b => bubbles.push({ type: 'supBrand', name: b }));
      selectedSupFamilies.forEach(f => f !== 'Tout' && bubbles.push({ type: 'supFamily', name: f }));
    }

    if (bubbles.length === 0) return null;

    return (
      <div className="flex flex-wrap items-center gap-2 mb-6 p-3 bg-zinc-900/50 rounded-xl border border-zinc-800">
        <span className="text-xs text-zinc-500 font-medium mr-2 uppercase tracking-wider">Filtres actifs:</span>
        {bubbles.map((b, i) => (
          <div key={i} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-sm">
            <span>{b.name}</span>
            <button onClick={() => removeFilter(b.type, b.name)} className="hover:bg-emerald-500/20 rounded-full p-0.5 transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
        <button onClick={clearAllFilters} className="text-sm text-zinc-400 hover:text-white underline ml-2 transition-colors">
          Tout effacer
        </button>
      </div>
    );
  };

  const toggleSelection = (id: string, type: 'food' | 'pmm' | 'sup') => {
    if (type === 'food') {
      setAllowedFoods(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    } else if (type === 'pmm') {
      setAllowedPmms(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    } else if (type === 'sup') {
      setAllowedSups(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
    }
  };

  const getSelectedFoodsDetails = () => {
    const selected = foods.filter(f => allowedFoods.includes(f.id));
    const grouped = selected.reduce((acc, curr) => {
      const fam = curr.family || 'Autres';
      if (!acc[fam]) acc[fam] = [];
      acc[fam].push(curr);
      return acc;
    }, {} as Record<string, Food[]>);
    return grouped;
  };

  const selectedFoodsGrouped = getSelectedFoodsDetails();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* HEADER & TABS */}
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="text-3xl font-bold text-zinc-50 tracking-tight">Nutrition et générateur</h2>
          <p className="text-zinc-400 mt-2">Gérez les bases de données et les sélections autorisées pour les plans.</p>
        </div>

        <div className="flex space-x-2 border-b border-zinc-800 pb-px">
          <button
            onClick={() => setTab('pmm')}
            className={\`px-6 py-3 text-sm font-semibold transition-all relative \${
              tab === 'pmm' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-t-lg'
            }\`}
          >
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4" />
              Prep My Meal
            </div>
            {tab === 'pmm' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full shadow-[0_-2px_8px_rgba(16,185,129,0.5)]" />}
          </button>
          
          <button
            onClick={() => setTab('foods')}
            className={\`px-6 py-3 text-sm font-semibold transition-all relative \${
              tab === 'foods' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-t-lg'
            }\`}
          >
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Base aliments
            </div>
            {tab === 'foods' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full shadow-[0_-2px_8px_rgba(16,185,129,0.5)]" />}
          </button>
          
          <button
            onClick={() => setTab('sup')}
            className={\`px-6 py-3 text-sm font-semibold transition-all relative \${
              tab === 'sup' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-t-lg'
            }\`}
          >
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4" />
              Compléments
            </div>
            {tab === 'sup' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full shadow-[0_-2px_8px_rgba(16,185,129,0.5)]" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative">
        {/* MAIN CONTENT AREA */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* TAB: PREP MY MEAL */}
          {tab === 'pmm' && (
            <div className="space-y-6">
              <div className="flex gap-4 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Rechercher un plat Prep My Meal..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPmms.map(p => {
                  const isSelected = allowedPmms.includes(p.id);
                  return (
                    <div key={p.id} className={\`p-4 rounded-xl border transition-all \${isSelected ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'}\`}>
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-bold text-zinc-100">{p.name}</h4>
                        <button 
                          onClick={() => toggleSelection(p.id, 'pmm')}
                          className={\`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 \${
                            isSelected ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-600' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }\`}
                        >
                          {isSelected ? <><Check className="w-4 h-4"/> Sélectionné</> : 'Sélectionner'}
                        </button>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-zinc-400">
                        <span className="flex items-center gap-1"><Package className="w-4 h-4"/> {p.ranking}</span>
                        <span>{p.kcal} kcal</span>
                        <span>{p.protein}g P</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: BASE ALIMENTS */}
          {tab === 'foods' && (
            <>
              {/* 1. Choix Enseigne */}
              <section className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800">
                <h3 className="text-sm font-semibold text-zinc-300 mb-3 uppercase tracking-wider flex items-center gap-2">
                  <Store className="w-4 h-4" /> Dans quelle enseigne fais-tu tes courses ?
                </h3>
                <div className="flex flex-wrap gap-2">
                  {SHOP_LIST.map(shop => (
                    <button
                      key={shop}
                      onClick={() => toggleArrayItem(selectedShops, setSelectedShops, shop, true, 'Toutes les enseignes')}
                      className={\`px-4 py-2 rounded-xl text-sm font-medium transition-all \${
                        selectedShops.includes(shop) 
                        ? 'bg-zinc-100 text-zinc-900 shadow-sm' 
                        : 'bg-zinc-800/50 text-zinc-400 border border-zinc-700/50 hover:bg-zinc-800 hover:text-zinc-200'
                      }\`}
                    >
                      {shop}
                    </button>
                  ))}
                </div>
              </section>

              {/* 2. Choix Familles */}
              <section className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800">
                <h3 className="text-sm font-semibold text-zinc-300 mb-3 uppercase tracking-wider flex items-center gap-2">
                  <Package className="w-4 h-4" /> Choisis les familles d'aliments
                </h3>
                <div className="flex flex-wrap gap-2">
                  {FAMILY_LIST.map(fam => (
                    <button
                      key={fam}
                      onClick={() => toggleArrayItem(selectedFamilies, setSelectedFamilies, fam, true, 'Tout')}
                      className={\`px-3 py-1.5 rounded-lg text-sm transition-all \${
                        selectedFamilies.includes(fam) 
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 font-medium' 
                        : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
                      }\`}
                    >
                      {fam}
                    </button>
                  ))}
                </div>
              </section>

              {/* 3. Bulles actives */}
              {renderBubbles()}

              {/* 4. Barre de recherche */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Rechercher un aliment, une marque ou un produit..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-4 pl-12 pr-4 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all text-lg shadow-sm"
                />
              </div>

              {/* 5. Filtres et Sources */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <section className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50">
                  <h3 className="text-xs font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Affiner les résultats</h3>
                  <div className="flex flex-wrap gap-2">
                    {ADVANCED_FILTERS.slice(0, 8).map(adv => (
                      <button
                        key={adv}
                        onClick={() => toggleArrayItem(selectedAdvanced, setSelectedAdvanced, adv)}
                        className={\`px-2.5 py-1 rounded-md text-xs transition-colors \${
                          selectedAdvanced.includes(adv) ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-zinc-800 text-zinc-400'
                        }\`}
                      >
                        {adv}
                      </button>
                    ))}
                  </div>
                </section>
                <section className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50">
                  <h3 className="text-xs font-semibold text-zinc-400 mb-3 uppercase tracking-wider">Sources</h3>
                  <div className="flex flex-col gap-2">
                    {SOURCES_LIST.map(src => (
                      <button
                        key={src}
                        onClick={() => toggleArrayItem(selectedSources, setSelectedSources, src)}
                        className={\`px-3 py-1.5 rounded-lg text-sm text-left transition-colors flex items-center gap-2 \${
                          selectedSources.includes(src) ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-zinc-800 text-zinc-400'
                        }\`}
                      >
                        {selectedSources.includes(src) && <Check className="w-3.5 h-3.5" />} {src}
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              {/* Results */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-zinc-200">{filteredFoods.length} aliments trouvés</h3>
                </div>
                
                {filteredFoods.length === 0 ? (
                  <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800 border-dashed">
                    <Info className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
                    <p className="text-zinc-300 font-medium">Aucun produit ne correspond à tous les filtres sélectionnés.</p>
                    <p className="text-zinc-500 text-sm mt-1">Essayez de retirer une bulle, ou affichez les produits génériques.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {filteredFoods.slice(0, 100).map(f => {
                      const isSelected = allowedFoods.includes(f.id);
                      return (
                        <div key={f.id} className={\`p-4 rounded-xl border flex flex-col justify-between transition-all \${
                          isSelected ? 'bg-emerald-500/5 border-emerald-500/30 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.2)]' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                        }\`}>
                          <div>
                            <div className="flex justify-between items-start mb-1">
                              <h4 className="font-bold text-zinc-100 line-clamp-2 pr-2">{f.name}</h4>
                              <span className="text-xs font-medium px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 flex-shrink-0">
                                {f.foodType === 'generic' ? 'Générique' : 'Commerce'}
                              </span>
                            </div>
                            <div className="text-xs text-zinc-400 mb-3 flex flex-wrap gap-x-2 gap-y-1">
                              {f.brand && <span className="text-blue-400 font-medium">{f.brand}</span>}
                              {f.shop && <span className="text-emerald-400">{f.shop}</span>}
                              <span className="text-zinc-500">• {f.family}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between mt-2 pt-3 border-t border-zinc-800/50">
                            <div className="flex gap-3 text-sm">
                              <div className="flex flex-col">
                                <span className="text-zinc-100 font-bold">{f.kcal}</span>
                                <span className="text-zinc-500 text-[10px] uppercase tracking-wider">Kcal</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-blue-400 font-bold">{f.protein}g</span>
                                <span className="text-zinc-500 text-[10px] uppercase tracking-wider">Prot</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-yellow-400 font-bold">{f.carbs}g</span>
                                <span className="text-zinc-500 text-[10px] uppercase tracking-wider">Gluc</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-red-400 font-bold">{f.fat}g</span>
                                <span className="text-zinc-500 text-[10px] uppercase tracking-wider">Lip</span>
                              </div>
                            </div>
                            
                            <button 
                              onClick={() => toggleSelection(f.id, 'food')}
                              className={\`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 \${
                                isSelected ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                              }\`}
                            >
                              {isSelected ? <><Check className="w-3.5 h-3.5"/> Ajouté</> : 'Ajouter'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {filteredFoods.length > 100 && (
                      <div className="col-span-full text-center py-4 text-zinc-500 text-sm bg-zinc-900 rounded-xl border border-zinc-800">
                        Et {filteredFoods.length - 100} autres résultats... Précisez votre recherche.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB: COMPLÉMENTS */}
          {tab === 'sup' && (
            <div className="space-y-6">
              <section className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800">
                <h3 className="text-sm font-semibold text-zinc-300 mb-3 uppercase tracking-wider flex items-center gap-2">
                  <Package className="w-4 h-4" /> Familles de compléments
                </h3>
                <div className="flex flex-wrap gap-2">
                  {SUP_FAMILIES.map(fam => (
                    <button
                      key={fam}
                      onClick={() => toggleArrayItem(selectedSupFamilies, setSelectedSupFamilies, fam, true, 'Tout')}
                      className={\`px-3 py-1.5 rounded-lg text-sm transition-all \${
                        selectedSupFamilies.includes(fam) 
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30 font-medium' 
                        : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
                      }\`}
                    >
                      {fam}
                    </button>
                  ))}
                </div>
              </section>

              {renderBubbles()}

              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Rechercher un complément..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-4 pl-12 pr-4 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredSups.map(s => {
                  const isSelected = allowedSups.includes(s.id);
                  return (
                    <div key={s.id} className={\`p-4 rounded-xl border flex flex-col justify-between transition-all \${
                      isSelected ? 'bg-purple-500/10 border-purple-500/30' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                    }\`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-bold text-zinc-100">{s.name}</h4>
                          <span className="text-xs text-zinc-400">{s.dose}</span>
                        </div>
                        <button 
                          onClick={() => toggleSelection(s.id, 'sup')}
                          className={\`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 \${
                            isSelected ? 'bg-purple-500 text-white hover:bg-purple-600' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }\`}
                        >
                          {isSelected ? <><Check className="w-4 h-4"/> Sélectionné</> : 'Sélectionner'}
                        </button>
                      </div>
                      <div className="flex gap-4 text-sm font-medium">
                        <span className="text-zinc-300">{s.kcal} kcal</span>
                        {s.protein ? <span className="text-blue-400">{s.protein}g P</span> : null}
                        {s.carbs ? <span className="text-yellow-400">{s.carbs}g G</span> : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* SIDEBAR: MES SÉLECTIONS */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 flex flex-col gap-4">
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col h-[calc(100vh-120px)]">
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-zinc-800">
                <h3 className="font-bold text-lg text-zinc-100 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  Mes sélections
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 space-y-6 custom-scrollbar">
                
                {/* PREP MY MEAL SECTION */}
                <div>
                  <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-3">Prep My Meal ({allowedPmms.length})</h4>
                  {allowedPmms.length === 0 ? (
                    <p className="text-sm text-zinc-600 italic">Aucun plat sélectionné.</p>
                  ) : (
                    <ul className="space-y-2">
                      {prepMyMeals.filter(p => allowedPmms.includes(p.id)).map(p => (
                        <li key={p.id} className="text-sm bg-zinc-950 p-2 rounded-lg flex justify-between items-center group">
                          <span className="text-zinc-300 truncate pr-2">{p.name}</span>
                          <button onClick={() => toggleSelection(p.id, 'pmm')} className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* ALIMENTS SECTION */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">Aliments ({allowedFoods.length})</h4>
                    {allowedFoods.length > 0 && (
                      <button onClick={() => setAllowedFoods([])} className="text-[10px] text-zinc-500 hover:text-zinc-300 uppercase">Vider</button>
                    )}
                  </div>
                  
                  {allowedFoods.length === 0 ? (
                    <p className="text-sm text-zinc-600 italic">Aucun aliment sélectionné.</p>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(selectedFoodsGrouped).map(([family, fds]) => (
                        <div key={family}>
                          <h5 className="text-[11px] font-semibold text-zinc-500 mb-1.5 uppercase">{family}</h5>
                          <ul className="space-y-1.5">
                            {fds.map(f => (
                              <li key={f.id} className="text-sm bg-zinc-950 p-2 rounded-lg flex justify-between items-start group">
                                <div className="flex flex-col overflow-hidden pr-2">
                                  <span className="text-zinc-200 text-xs font-medium truncate">{f.name}</span>
                                  {f.brand && <span className="text-zinc-500 text-[10px] truncate">{f.brand}</span>}
                                </div>
                                <button onClick={() => toggleSelection(f.id, 'food')} className="text-zinc-600 hover:text-red-400 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* COMPLEMENTS SECTION */}
                <div>
                  <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3">Compléments ({allowedSups.length})</h4>
                  {allowedSups.length === 0 ? (
                    <p className="text-sm text-zinc-600 italic">Aucun complément sélectionné.</p>
                  ) : (
                    <ul className="space-y-2">
                      {supplements.filter(s => allowedSups.includes(s.id)).map(s => (
                        <li key={s.id} className="text-sm bg-zinc-950 p-2 rounded-lg flex justify-between items-center group">
                          <span className="text-zinc-300 truncate pr-2">{s.name}</span>
                          <button onClick={() => toggleSelection(s.id, 'sup')} className="text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

              </div>

              <div className="pt-4 border-t border-zinc-800 mt-4">
                <button 
                  onClick={handleSaveChanges}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-xl transition-colors shadow-lg shadow-emerald-900/20"
                >
                  Enregistrer les choix
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
      
    </div>
  );
};
`

fs.writeFileSync('src/pages/BaseAliments.tsx', content);
console.log('Successfully wrote BaseAliments.tsx');
