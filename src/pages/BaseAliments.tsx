import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../store/AppContext';
import { 
  Package, UtensilsCrossed, Search, Plus, CheckCircle2, 
  X, Trash2, Pill, Check, Store, ShoppingCart, 
  Sparkles, Tag, ArrowRightLeft, Salad, Sandwich, Flame, Coffee, ChevronDown, ChevronUp,
  ShieldCheck, Dumbbell, Moon, Activity, Zap
} from 'lucide-react';
import { Food, Supplement, PrepMyMeal } from '../types';
import { getGenericFoodsOnly, getBrandAlternatives, getGenericEquivalent, getFoodGenericKey } from '../lib/genericFoodMatcher';
import { checkFoodRestriction } from '../lib/preferenceMatcher';
import { genericFoodsDB } from '../data/genericFoodsDB';
import { 
  getPersonalizedPacks, 
  resolvePersonalizedPackFoods, 
  getFoodCanonicalIdentity, 
  findSelectedFoodMatch,
  getMatchingSelectedIds,
  PersonalizedPack,
  getPersonalizedSupplementPacks,
  getRecommendedSupplements,
  getSupplementFamily,
  SupplementPack,
  RecommendedSupplementItem
} from '../lib/recommendationEngine';

const SHOP_LIST = [
  'Toutes les enseignes', 'Auchan', 'Carrefour', 'E.Leclerc', 'Intermarché', 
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
  'Dîner', 'Collation', 'Sans cuisson', 'Prêt à consommer'
];

const SUP_FAMILIES = [
  'Tout', 'Protéines', 'Créatine', 'Vitamines', 'Minéraux', 'Oméga-3', 
  'Hydratation', 'Pré-entraînement', 'Récupération', 'Autres'
];

const SUP_EXPLORER_FAMILIES = [
  'Tout', 
  'Santé & Vitalité', 
  'Protéines & Poudres', 
  'Force & Créatine', 
  'Acides aminés & BCAA', 
  'Articulations & Tendons', 
  'Sommeil & Récupération', 
  'Énergie & Pré-entraînement', 
  'Sèche & Définition', 
  'Digestion & Équilibre'
];

export const BaseAliments: React.FC = () => {
  const { foods, prepMyMeals, supplements, currentUser, updateUser, addFood } = useAppContext();
  
  const [tab, setTab] = useState<'pmm' | 'foods' | 'sup'>('foods');
  const [catalogMode, setCatalogMode] = useState<'generic' | 'brand'>('generic');

  // Shared Filters
  const [search, setSearch] = useState('');
  
  // Foods Filters
  const [selectedShops, setSelectedShops] = useState<string[]>(['Toutes les enseignes']);
  const [selectedFamilies, setSelectedFamilies] = useState<string[]>(['Tout']);
  const [selectedAdvanced, setSelectedAdvanced] = useState<string[]>([]);
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);
  
  // Sups Filters & States
  const [selectedSupBrands, setSelectedSupBrands] = useState<string[]>([]);
  const [selectedSupFamilies, setSelectedSupFamilies] = useState<string[]>(['Tout']);
  const [selectedSupFamily, setSelectedSupFamily] = useState<string>('Tout');
  const [expandedSupPackId, setExpandedSupPackId] = useState<string | null>(null);
  const [isSupExplorerOpen, setIsSupExplorerOpen] = useState(false);

  // Selection states (synced to currentUser.settings)
  const [allowedFoods, setAllowedFoods] = useState<string[]>([]);
  const [allowedPmms, setAllowedPmms] = useState<string[]>([]);
  const [allowedSups, setAllowedSups] = useState<string[]>([]);
  const [expandedPackId, setExpandedPackId] = useState<string | null>(null);
  const [customizingFood, setCustomizingFood] = useState<Food | null>(null);
  const [brandSearchModal, setBrandSearchModal] = useState('');
  const [modalShopFilter, setModalShopFilter] = useState('Tout');
  const [selectionSearch, setSelectionSearch] = useState('');
  const [selectionFamilyFilter, setSelectionFamilyFilter] = useState('Tout');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Manual Add Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', brand: '', shop: '', family: 'Autres', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' });

  // Database of all available foods deduplicated & filtered
  const validFoodsMap = useMemo(() => {
    const map = new Map<string, Food>();
    genericFoodsDB.forEach(f => map.set(f.id, f));
    foods.forEach(f => {
      if (
        f.family === 'Compléments' || 
        f.id === 'f_omega3' || 
        f.id === 'f_whey' || 
        f.name.toLowerCase().includes('oméga-3') || 
        f.name.toLowerCase().includes('omega-3') || 
        f.name.toLowerCase().includes('whey isolate')
      ) {
        return;
      }
      map.set(f.id, f);
    });
    return map;
  }, [foods]);

  const allValidFoods = useMemo(() => Array.from(validFoodsMap.values()), [validFoodsMap]);

  // Unbranded generic foods list (1 entry per generic food, deduplicated by canonical identity)
  const genericFoodsList = useMemo(() => {
    return getGenericFoodsOnly(allValidFoods);
  }, [allValidFoods]);

  // Sync state from currentUser
  useEffect(() => {
    if (currentUser?.settings?.allowedFoodIds) {
      const valid = currentUser.settings.allowedFoodIds.filter(id => validFoodsMap.has(id));
      setAllowedFoods(valid);
    } else {
      const defaults = genericFoodsList.slice(0, 10).map(f => f.id);
      setAllowedFoods(defaults);
    }
    if (currentUser?.settings?.allowedPmmIds) {
      setAllowedPmms(currentUser.settings.allowedPmmIds);
    }
    if (currentUser?.settings?.allowedSupplementIds) {
      setAllowedSups(currentUser.settings.allowedSupplementIds);
    }
    if (currentUser?.settings?.shops && currentUser.settings.shops.length > 0) {
      setSelectedShops(currentUser.settings.shops);
    }
  }, [currentUser?.id, currentUser?.settings, validFoodsMap, genericFoodsList]);

  // Sync helpers
  const syncAllowedFoods = (newIds: string[], message?: string) => {
    const sanitized = [...new Set(newIds)].filter(id => validFoodsMap.has(id));
    setAllowedFoods(sanitized);
    if (currentUser) {
      updateUser(currentUser.id, {
        settings: {
          ...currentUser.settings,
          allowedFoodIds: sanitized,
          shops: selectedShops,
        }
      });
      if (message) {
        setSaveFeedback(message);
        setTimeout(() => setSaveFeedback(null), 3000);
      }
    }
  };

  const syncAllowedPmms = (newIds: string[]) => {
    const pmmIds = new Set(prepMyMeals.map(p => p.id));
    const sanitized = [...new Set(newIds)].filter(id => pmmIds.has(id));
    setAllowedPmms(sanitized);
    if (currentUser) {
      updateUser(currentUser.id, {
        settings: {
          ...currentUser.settings,
          allowedPmmIds: sanitized,
        }
      });
    }
  };

  const syncAllowedSups = (newIds: string[]) => {
    const supIds = new Set(supplements.map(s => s.id));
    const sanitized = [...new Set(newIds)].filter(id => supIds.has(id));
    setAllowedSups(sanitized);
    if (currentUser) {
      updateUser(currentUser.id, {
        settings: {
          ...currentUser.settings,
          allowedSupplementIds: sanitized,
        }
      });
    }
  };

  const handleSaveChanges = () => {
    if (currentUser) {
      updateUser(currentUser.id, {
        settings: {
          ...currentUser.settings,
          allowedFoodIds: allowedFoods,
          allowedPmmIds: allowedPmms,
          allowedSupplementIds: allowedSups,
          shops: selectedShops,
        }
      });
      setSaveFeedback('Sélections et préférences enregistrées avec succès !');
      setTimeout(() => setSaveFeedback(null), 3000);
    }
  };

  // Toggle selection
  const toggleSelection = (id: string, type: 'food' | 'pmm' | 'sup') => {
    if (type === 'food') {
      const isCurrentlyAllowed = allowedFoods.includes(id);
      const updated = isCurrentlyAllowed 
        ? allowedFoods.filter(fId => fId !== id)
        : [...allowedFoods, id];
      syncAllowedFoods(updated);
    } else if (type === 'pmm') {
      const isCurrentlyAllowed = allowedPmms.includes(id);
      const updated = isCurrentlyAllowed
        ? allowedPmms.filter(pId => pId !== id)
        : [...allowedPmms, id];
      syncAllowedPmms(updated);
    } else if (type === 'sup') {
      const isCurrentlyAllowed = allowedSups.includes(id);
      const updated = isCurrentlyAllowed
        ? allowedSups.filter(sId => sId !== id)
        : [...allowedSups, id];
      syncAllowedSups(updated);
    }
  };

  // Toggle a generic/pack food with full canonical/brand match awareness
  const togglePackFood = (targetFood: Food) => {
    const matchingIds = getMatchingSelectedIds(targetFood, allowedFoods, validFoodsMap);
    if (matchingIds.length > 0) {
      syncAllowedFoods(allowedFoods.filter(id => !matchingIds.includes(id)));
    } else {
      syncAllowedFoods([...allowedFoods, targetFood.id]);
    }
  };

  // Replace a generic food with a specific brand food
  const handleSelectAlternative = (genericFood: Food, brandAlternative: Food) => {
    const genericKey = getFoodGenericKey(genericFood);
    const updated = allowedFoods.filter(id => {
      if (id === genericFood.id || id === brandAlternative.id) return false;
      const item = validFoodsMap.get(id);
      if (!item) return false;
      return getFoodGenericKey(item) !== genericKey;
    });
    updated.push(brandAlternative.id);
    syncAllowedFoods(
      updated, 
      `Marque choisie : "${brandAlternative.name}" (${brandAlternative.brand || 'Commerce'})`
    );
    setCustomizingFood(null);
    setBrandSearchModal('');
  };

  // Revert back to unbranded generic reference
  const handleRevertToGeneric = (brandFood: Food) => {
    const genericEquivalent = getGenericEquivalent(brandFood, genericFoodsList);
    if (!genericEquivalent) {
      toggleSelection(brandFood.id, 'food');
      return;
    }
    const genericKey = getFoodGenericKey(genericEquivalent);
    const updated = allowedFoods.filter(id => {
      if (id === brandFood.id || id === genericEquivalent.id) return false;
      const item = validFoodsMap.get(id);
      if (!item) return false;
      return getFoodGenericKey(item) !== genericKey;
    });
    updated.push(genericEquivalent.id);
    syncAllowedFoods(
      updated,
      `Revenu à la référence générique : "${genericEquivalent.name}"`
    );
  };

  // Dynamically prioritized packs according to up-to-date member settings
  const personalizedPacks = useMemo(() => {
    return getPersonalizedPacks(currentUser?.settings, currentUser?.objective);
  }, [currentUser?.settings, currentUser?.objective]);

  // Pack actions with canonical deduplication (never duplicate foods or inflate counters)
  const handleAddPackFoods = (pack: PersonalizedPack) => {
    const { allowed } = resolvePersonalizedPackFoods(pack, genericFoodsList, currentUser?.settings);
    const set = new Set<string>(allowedFoods);
    let addedCount = 0;
    allowed.forEach(f => {
      const { canonicalKey } = getFoodCanonicalIdentity(f);
      const alreadySelected = Array.from(set).some(id => {
        const existing = validFoodsMap.get(id);
        return existing && getFoodCanonicalIdentity(existing).canonicalKey === canonicalKey;
      });
      if (!alreadySelected) {
        set.add(f.id);
        addedCount++;
      }
    });
    syncAllowedFoods(
      Array.from(set), 
      addedCount > 0 
        ? `Pack "${pack.title}" : ${addedCount} aliment${addedCount > 1 ? 's' : ''} ajouté${addedCount > 1 ? 's' : ''} !`
        : `Les aliments de ce pack sont déjà présents dans vos sélections.`
    );
  };

  const handleRemovePackFoods = (pack: PersonalizedPack) => {
    const { allMatched } = resolvePersonalizedPackFoods(pack, genericFoodsList, currentUser?.settings);
    const packCanonicalKeys = new Set(allMatched.map(f => getFoodCanonicalIdentity(f).canonicalKey));
    const updated = allowedFoods.filter(id => {
      const f = validFoodsMap.get(id);
      if (!f) return false;
      const { canonicalKey } = getFoodCanonicalIdentity(f);
      return !packCanonicalKeys.has(canonicalKey);
    });
    syncAllowedFoods(updated, `Pack "${pack.title}" retiré de vos sélections.`);
  };

  // Toggle helper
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
    if (type === 'supBrand') toggleArrayItem(selectedSupBrands, setSelectedSupBrands, item);
    if (type === 'supFamily') toggleArrayItem(selectedSupFamilies, setSelectedSupFamilies, item, true, 'Tout');
  };

  const clearAllFilters = () => {
    setSelectedShops(['Toutes les enseignes']);
    setSelectedFamilies(['Tout']);
    setSelectedAdvanced([]);
    setSelectedSupBrands([]);
    setSelectedSupFamilies(['Tout']);
    setSearch('');
    setOnlyRecommended(false);
  };

  // Filtered Foods based on catalogMode ('generic' | 'brand')
  const filteredFoods = useMemo(() => {
    if (tab !== 'foods') return [];
    
    let pool: Food[];
    if (catalogMode === 'generic') {
      pool = genericFoodsList;
    } else {
      pool = allValidFoods.filter(f => f.foodType !== 'generic' && f.brand && f.brand !== 'Générique');
    }

    const result = pool.filter(f => {
      // Search
      if (search) {
        const s = search.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
        const sWords = s.split(/\s+/);
        const name = (f.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const searchName = (f.searchName || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const brand = (f.brand || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const shop = (f.shop || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const combined = `${name} ${searchName} ${brand} ${shop}`;
        
        const combinedWords = combined.split(/\s+/);
        for (const w of sWords) {
          const match = combinedWords.some(cw => {
            if (cw.startsWith(w)) return true;
            if (w === cw + 's' || w === cw + 'x') return true;
            return false;
          });
          if (!match) return false;
        }
      }

      // Shop Logic (Brand mode only)
      if (catalogMode !== 'generic' && !selectedShops.includes('Toutes les enseignes')) {
        let matchShop = false;
        for (const shop of selectedShops) {
          if (f.shop?.includes(shop)) {
            matchShop = true;
            break;
          }
        }
        if (!matchShop) return false;
      }

      // Family Logic
      if (!selectedFamilies.includes('Tout')) {
        const fFamily = f.family || 'Autres';
        let matchFam = false;
        for (const fam of selectedFamilies) {
          if (fFamily === fam) matchFam = true;
          if (fam === 'Pains' && fFamily === 'Pains et assimilés') matchFam = true;
          if (fam === 'Poissons' && (fFamily === 'Poissons maigres' || fFamily === 'Poissons gras')) matchFam = true;
          if (fam === 'Oléagineux' && fFamily === 'Oléagineux et graines') matchFam = true;
          if (fam === 'Féculents' && fFamily === 'Féculents et céréales') matchFam = true;
        }
        if (!matchFam) return false;
      }

      // Advanced filters
      if (selectedAdvanced.length > 0) {
        for (const adv of selectedAdvanced) {
          if (adv === 'Riche en protéines' && f.protein < 15 && f.dominantMacro !== 'Protéines') return false;
          if (adv === 'Faible en calories' && f.kcal > 50) return false;
          if (adv === 'Sans sucres ajoutés' && f.sugar && f.sugar > 5) return false;
        }
      }

      return true;
    });

    if (search) {
      const s = search.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
      result.sort((a, b) => {
        const aName = (a.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const bName = (b.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const aExact = aName === s;
        const bExact = bName === s;
        if (aExact && !bExact) return -1;
        if (bExact && !aExact) return 1;
        return aName.localeCompare(bName);
      });
    } else {
      result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }

    return result;
  }, [allValidFoods, genericFoodsList, tab, search, selectedShops, selectedFamilies, selectedAdvanced, catalogMode]);

  // Selected food objects for sidebar
  const selectedFoodObjects = useMemo(() => {
    return allowedFoods
      .map(id => validFoodsMap.get(id))
      .filter((f): f is Food => !!f);
  }, [allowedFoods, validFoodsMap]);

  const filteredSelectedFoodObjects = useMemo(() => {
    return selectedFoodObjects.filter(f => {
      if (selectionFamilyFilter !== 'Tout' && f.family !== selectionFamilyFilter) return false;
      if (selectionSearch) {
        const q = selectionSearch.toLowerCase();
        const matchName = (f.name || '').toLowerCase().includes(q);
        const matchBrand = (f.brand || '').toLowerCase().includes(q);
        const matchShop = (f.shop || '').toLowerCase().includes(q);
        if (!matchName && !matchBrand && !matchShop) return false;
      }
      return true;
    });
  }, [selectedFoodObjects, selectionFamilyFilter, selectionSearch]);

  const visibleSelectedCount = useMemo(() => {
    if (catalogMode === 'generic') {
      return filteredFoods.filter(f => Boolean(findSelectedFoodMatch(f, allowedFoods, validFoodsMap))).length;
    }
    return filteredFoods.filter(f => allowedFoods.includes(f.id)).length;
  }, [catalogMode, filteredFoods, allowedFoods, validFoodsMap]);

  const handleSelectAllVisible = () => {
    const set = new Set<string>(allowedFoods);
    filteredFoods.forEach(f => {
      const restriction = checkFoodRestriction(f, currentUser?.settings);
      if (restriction.compliant) {
        set.add(f.id);
      }
    });
    syncAllowedFoods(Array.from(set), `${filteredFoods.length} aliments ajoutés.`);
  };

  const handleDeselectAllVisible = () => {
    if (catalogMode === 'generic') {
      const idsToRemove = new Set<string>();
      filteredFoods.forEach(f => {
        getMatchingSelectedIds(f, allowedFoods, validFoodsMap).forEach(id => idsToRemove.add(id));
      });
      const updated = allowedFoods.filter(id => !idsToRemove.has(id));
      syncAllowedFoods(updated, `Aliments retirés des sélections.`);
      return;
    }
    const visibleIds = new Set(filteredFoods.map(f => f.id));
    const updated = allowedFoods.filter(id => !visibleIds.has(id));
    syncAllowedFoods(updated, `Aliments retirés des sélections.`);
  };

  const handleClearAllSelectedFoods = () => {
    syncAllowedFoods([], "Toutes les sélections d'aliments ont été vidées.");
  };

  // Alternatives in modal
  const modalAlternatives = useMemo(() => {
    if (!customizingFood) return { inPreferredShops: [], inOtherShops: [], allAlternatives: [] };
    const res = getBrandAlternatives(customizingFood, allValidFoods, selectedShops);
    
    const filterList = (list: Food[]) => {
      return list.filter(item => {
        if (modalShopFilter !== 'Tout' && !item.shop?.includes(modalShopFilter)) return false;
        if (brandSearchModal) {
          const q = brandSearchModal.toLowerCase();
          const mName = (item.name || '').toLowerCase().includes(q);
          const mBrand = (item.brand || '').toLowerCase().includes(q);
          const mShop = (item.shop || '').toLowerCase().includes(q);
          if (!mName && !mBrand && !mShop) return false;
        }
        return true;
      });
    };

    return {
      inPreferredShops: filterList(res.inPreferredShops),
      inOtherShops: filterList(res.inOtherShops),
      allAlternatives: filterList(res.allAlternatives)
    };
  }, [customizingFood, allValidFoods, selectedShops, brandSearchModal, modalShopFilter]);

  // Selected supplement objects for sidebar
  const selectedSupObjects = useMemo(() => {
    return allowedSups
      .map(id => supplements.find(s => s.id === id))
      .filter((s): s is Supplement => !!s);
  }, [allowedSups, supplements]);

  const filteredSelectedSupObjects = useMemo(() => {
    return selectedSupObjects.filter(s => {
      if (selectionSearch) {
        const q = selectionSearch.toLowerCase();
        return s.name.toLowerCase().includes(q) || (s.dose && s.dose.toLowerCase().includes(q));
      }
      return true;
    });
  }, [selectedSupObjects, selectionSearch]);

  // Selected PMM objects for sidebar
  const selectedPmmObjects = useMemo(() => {
    return allowedPmms
      .map(id => prepMyMeals.find(p => p.id === id))
      .filter((p): p is PrepMyMeal => !!p);
  }, [allowedPmms, prepMyMeals]);

  const filteredSelectedPmmObjects = useMemo(() => {
    return selectedPmmObjects.filter(p => {
      if (selectionSearch) {
        const q = selectionSearch.toLowerCase();
        return p.name.toLowerCase().includes(q);
      }
      return true;
    });
  }, [selectedPmmObjects, selectionSearch]);

  // Personalized Supplement Packs
  const personalizedSupPacks = useMemo(() => {
    return getPersonalizedSupplementPacks(
      currentUser?.settings,
      currentUser?.bilanDeForme,
      currentUser?.objective || currentUser?.settings?.dietIntensity,
      currentUser?.sportQuestionnaire
    );
  }, [currentUser?.settings, currentUser?.bilanDeForme, currentUser?.objective, currentUser?.settings?.dietIntensity, currentUser?.sportQuestionnaire]);

  // Individual Recommended Supplements
  const recommendedSupplements = useMemo(() => {
    return getRecommendedSupplements(
      supplements,
      currentUser?.settings,
      currentUser?.bilanDeForme,
      currentUser?.objective || currentUser?.settings?.dietIntensity,
      currentUser?.sportQuestionnaire
    );
  }, [supplements, currentUser?.settings, currentUser?.bilanDeForme, currentUser?.objective, currentUser?.settings?.dietIntensity, currentUser?.sportQuestionnaire]);

  // Filtered Sups
  const filteredSups = useMemo(() => {
    if (tab !== 'sup') return [];
    return supplements.filter(s => {
      if (search && !s.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (selectedSupFamily !== 'Tout' && getSupplementFamily(s) !== selectedSupFamily) return false;
      return true;
    });
  }, [supplements, tab, search, selectedSupFamily]);

  // Filtered PMM
  const filteredPmms = useMemo(() => {
    if (tab !== 'pmm') return [];
    return prepMyMeals.filter(p => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [prepMyMeals, tab, search]);

  // Supplement Pack Handlers
  const handleAddSupPack = (pack: SupplementPack) => {
    const newSet = new Set([...allowedSups, ...pack.targetSupplementIds]);
    syncAllowedSups(Array.from(newSet));
    setSaveFeedback(`Pack « ${pack.title} » ajouté aux sélections.`);
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleRemoveSupPack = (pack: SupplementPack) => {
    const packTargetIds = new Set(pack.targetSupplementIds);
    const updated = allowedSups.filter(id => !packTargetIds.has(id));
    syncAllowedSups(updated);
    setSaveFeedback(`Compléments du pack retirés des sélections.`);
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleSelectAllRecommendedSups = () => {
    const recIds = recommendedSupplements.map(item => item.supplement.id);
    const newSet = new Set([...allowedSups, ...recIds]);
    syncAllowedSups(Array.from(newSet));
    setSaveFeedback(`${recommendedSupplements.length} compléments recommandés ajoutés.`);
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleSelectAllVisibleSups = () => {
    const newSet = new Set([...allowedSups, ...filteredSups.map(s => s.id)]);
    syncAllowedSups(Array.from(newSet));
    setSaveFeedback(`${filteredSups.length} compléments ajoutés.`);
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleDeselectAllVisibleSups = () => {
    const visibleIds = new Set(filteredSups.map(s => s.id));
    const updated = allowedSups.filter(id => !visibleIds.has(id));
    syncAllowedSups(updated);
    setSaveFeedback(`Compléments retirés des sélections.`);
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleClearAllSelectedSups = () => {
    syncAllowedSups([]);
    setSaveFeedback('Toutes les sélections de compléments ont été vidées.');
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const renderSupPackIcon = (iconName: SupplementPack['iconName']) => {
    if (iconName === 'ShieldCheck') return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
    if (iconName === 'Dumbbell') return <Dumbbell className="w-4 h-4 text-blue-400" />;
    if (iconName === 'Moon') return <Moon className="w-4 h-4 text-indigo-400" />;
    if (iconName === 'Activity') return <Activity className="w-4 h-4 text-rose-400" />;
    if (iconName === 'Flame') return <Flame className="w-4 h-4 text-red-400" />;
    return <Zap className="w-4 h-4 text-amber-400" />;
  };

  const renderBubbles = () => {
    const bubbles = [];
    if (tab === 'foods') {
      if (catalogMode !== 'generic') {
        selectedShops.forEach(s => s !== 'Toutes les enseignes' && bubbles.push({ type: 'shop', name: s }));
      }
      selectedFamilies.forEach(f => f !== 'Tout' && bubbles.push({ type: 'family', name: f }));
      selectedAdvanced.forEach(a => bubbles.push({ type: 'advanced', name: a }));
    } else if (tab === 'sup') {
      selectedSupBrands.forEach(b => bubbles.push({ type: 'supBrand', name: b }));
      selectedSupFamilies.forEach(f => f !== 'Tout' && bubbles.push({ type: 'supFamily', name: f }));
    }

    if (bubbles.length === 0 && !onlyRecommended) return null;

    return (
      <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-zinc-900/60 rounded-xl border border-zinc-800">
        <span className="text-xs text-zinc-500 font-medium mr-1 uppercase tracking-wider">Filtres actifs:</span>
        {onlyRecommended && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/30 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recommandés selon préférences</span>
            <button onClick={() => setOnlyRecommended(false)} className="hover:bg-amber-500/20 rounded-full p-0.5 transition-colors">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        {bubbles.map((b, i) => (
          <div key={i} className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs">
            <span>{b.name}</span>
            <button onClick={() => removeFilter(b.type, b.name)} className="hover:bg-emerald-500/20 rounded-full p-0.5 transition-colors">
              <X className="w-3 h-3" />
            </button>
          </div>
        ))}
        <button onClick={clearAllFilters} className="text-xs text-zinc-400 hover:text-white underline ml-2 transition-colors">
          Tout effacer
        </button>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* HEADER & TABS */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 w-full">
          <div>
            <h2 className="text-3xl font-bold text-zinc-50 tracking-tight">Nutrition</h2>
            <p className="text-zinc-400 mt-2">
              Base de données d'aliments, plats et compléments avec valeurs nutritionnelles de référence et personnalisation par marques.
            </p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-colors shadow-lg shadow-emerald-900/20"
          >
            <Plus className="w-5 h-5 mr-2" />
            Ajouter manuellement
          </button>
        </div>

        {/* FEEDBACK TOAST BANNER */}
        {saveFeedback && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between animate-in fade-in slide-in-from-top-2">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {saveFeedback}
            </span>
            <button onClick={() => setSaveFeedback(null)} className="text-emerald-500 hover:text-emerald-300">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex space-x-2 border-b border-zinc-800 pb-px">
          <button
            onClick={() => setTab('foods')}
            className={`px-6 py-3 text-sm font-semibold transition-all relative ${
              tab === 'foods' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-t-lg'
            }`}
          >
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Base aliments ({selectedFoodObjects.length})
            </div>
            {tab === 'foods' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full shadow-[0_-2px_8px_rgba(16,185,129,0.5)]" />}
          </button>

          <button
            onClick={() => setTab('pmm')}
            className={`px-6 py-3 text-sm font-semibold transition-all relative ${
              tab === 'pmm' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-t-lg'
            }`}
          >
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="w-4 h-4" />
              Prep My Meal ({allowedPmms.length})
            </div>
            {tab === 'pmm' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full shadow-[0_-2px_8px_rgba(16,185,129,0.5)]" />}
          </button>
          
          <button
            onClick={() => setTab('sup')}
            className={`px-6 py-3 text-sm font-semibold transition-all relative ${
              tab === 'sup' ? 'text-white' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-t-lg'
            }`}
          >
            <div className="flex items-center gap-2">
              <Pill className="w-4 h-4" />
              Compléments ({allowedSups.length})
            </div>
            {tab === 'sup' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-t-full shadow-[0_-2px_8px_rgba(16,185,129,0.5)]" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative">
        {/* MAIN CONTENT AREA */}
        <div className="lg:col-span-3 space-y-8">
          
          {/* TAB: BASE ALIMENTS */}
          {tab === 'foods' && (
            <>
              {/* MODE SWITCHER: BASE GÉNÉRIQUE VS MARQUES & ENSEIGNES */}
              <div className="bg-zinc-900 p-4 rounded-2xl border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-100">
                      Affichage du catalogue alimentaire
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {catalogMode === 'generic' 
                        ? 'Base générique de référence : une seule entrée par aliment (table Ciqual Anses), sans démultiplication par marque.' 
                        : 'Produits de marques et d\'enseignes précises.'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center p-1 bg-zinc-950 rounded-xl border border-zinc-800 shrink-0">
                  <button
                    onClick={() => setCatalogMode('generic')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      catalogMode === 'generic'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Salad className="w-3.5 h-3.5" />
                    Base générique (Recommandé)
                  </button>

                  <button
                    onClick={() => setCatalogMode('brand')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      catalogMode === 'brand'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Store className="w-3.5 h-3.5" />
                    Par marques & enseignes
                  </button>
                </div>
              </div>

              {/* ---------------------------------------------------- */}
              {/* MODE 1 : BASE GÉNÉRIQUE                              */}
              {/* ---------------------------------------------------- */}
              {catalogMode === 'generic' ? (
                <div className="space-y-6">
                  
                  {/* ÉTAPE 1 : SÉLECTION RAPIDE — TES PACKS D'ALIMENTS (AFFICHÉ EN PREMIER) */}
                  <section className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-950 p-6 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                          <Salad className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                            Sélection rapide — Tes packs d'aliments
                          </h3>
                          <p className="text-xs text-zinc-400">
                            Point de départ recommandé : choisissez des packs adaptés à vos habitudes, textures et rythme de repas.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* PACKS CARDS - ALIGNEMENT ET TITRES PARFAITS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                      {personalizedPacks.map(pack => {
                        const { allMatched, allowed, excluded } = resolvePersonalizedPackFoods(pack, genericFoodsList, currentUser?.settings);
                        
                        const packItemsWithMatch = allMatched.map(item => ({
                          item,
                          matchedFood: findSelectedFoodMatch(item, allowedFoods, validFoodsMap)
                        }));

                        const allowedIdsSet = new Set(allowed.map(f => f.id));
                        const selectedEntries = packItemsWithMatch.filter(e => Boolean(e.matchedFood) && allowedIdsSet.has(e.item.id));
                        const selectedCountInPack = selectedEntries.length;
                        const isAllSelected = allowed.length > 0 && selectedCountInPack === allowed.length;
                        const isExpanded = expandedPackId === pack.id;

                        const renderPackIcon = () => {
                          if (pack.iconName === 'UtensilsCrossed') return <UtensilsCrossed className="w-4 h-4 text-emerald-400" />;
                          if (pack.iconName === 'Sandwich') return <Sandwich className="w-4 h-4 text-amber-400" />;
                          if (pack.iconName === 'Salad') return <Salad className="w-4 h-4 text-emerald-400" />;
                          if (pack.iconName === 'Sparkles') return <Sparkles className="w-4 h-4 text-purple-400" />;
                          if (pack.iconName === 'Flame') return <Flame className="w-4 h-4 text-red-400" />;
                          return <Coffee className="w-4 h-4 text-yellow-400" />;
                        };

                        return (
                          <div 
                            key={pack.id} 
                            className={`p-4 rounded-xl border flex flex-col justify-between h-full transition-all ${
                              pack.badge 
                                ? 'bg-zinc-900/90 border-amber-500/30 ring-1 ring-amber-500/20' 
                                : selectedCountInPack > 0
                                  ? 'bg-zinc-950/90 border-emerald-500/30'
                                  : 'bg-zinc-950/80 border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            <div className="flex-1 flex flex-col">
                              {/* Badge dédié sur sa propre ligne pour ne jamais empiéter sur le titre */}
                              {pack.badge && (
                                <div className="mb-2">
                                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                    <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                                    <span>{pack.badge}</span>
                                  </span>
                                </div>
                              )}

                              {/* Ligne de titre complète avec icône */}
                              <div className="flex items-start gap-2.5 mb-2">
                                <div className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 shrink-0 mt-0.5">
                                  {renderPackIcon()}
                                </div>
                                <h4 className="font-bold text-zinc-100 text-sm leading-snug break-words flex-1">
                                  {pack.title}
                                </h4>
                              </div>

                              <p className="text-xs text-zinc-400 mb-3 leading-relaxed flex-1">
                                {pack.description}
                              </p>

                              <div className="flex items-center justify-between text-xs text-zinc-500 mb-2.5 pb-2 border-b border-zinc-800/60 gap-2">
                                <span className="font-medium text-zinc-300">
                                  {allowed.length} aliment{allowed.length > 1 ? 's' : ''}
                                  {excluded.length > 0 && (
                                    <span className="text-[10px] text-amber-400/90 ml-1.5">({excluded.length} exclu{excluded.length > 1 ? 's' : ''})</span>
                                  )}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setExpandedPackId(isExpanded ? null : pack.id)}
                                  className={`font-semibold hover:underline cursor-pointer ${selectedCountInPack > 0 ? 'text-emerald-400' : 'text-zinc-500'}`}
                                >
                                  {selectedCountInPack}/{allowed.length} sélectionnés
                                </button>
                              </div>

                              {/* Selected items directly identifiable even when collapsed */}
                              {selectedCountInPack > 0 && !isExpanded && (
                                <div className="mb-3 flex flex-wrap gap-1.5">
                                  {selectedEntries.map(({ item }) => (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => togglePackFood(item)}
                                      title="Cliquer pour retirer de la sélection"
                                      className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-red-500/15 hover:text-red-300 hover:border-red-500/30 transition-colors"
                                    >
                                      <Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                                      <span className="truncate max-w-[140px]">{item.name}</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Collapsible Generic Foods Preview */}
                            {isExpanded && (
                              <div className="mb-3 space-y-1.5 max-h-60 overflow-y-auto pr-1 custom-scrollbar bg-zinc-950 p-2.5 rounded-lg border border-zinc-800">
                                <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">
                                  Aliments du pack ({selectedCountInPack}/{allowed.length} compatibles) :
                                </span>
                                {packItemsWithMatch.map(({ item, matchedFood }) => {
                                  const isChecked = Boolean(matchedFood);
                                  const isBrandOverride = Boolean(matchedFood && matchedFood.foodType !== 'generic' && matchedFood.id !== item.id);
                                  const isVariantMatch = Boolean(matchedFood && matchedFood.foodType === 'generic' && matchedFood.id !== item.id);
                                  const restriction = checkFoodRestriction(item, currentUser?.settings);
                                  const isRestricted = !restriction.compliant;

                                  return (
                                    <div 
                                      key={item.id} 
                                      className={`flex items-center justify-between text-xs py-1.5 px-2 rounded-lg transition-colors gap-2 border ${
                                        isChecked
                                          ? 'bg-emerald-500/10 border-emerald-500/30'
                                          : 'border-transparent hover:bg-zinc-900/60'
                                      }`}
                                    >
                                      <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                                        <input 
                                          type="checkbox"
                                          disabled={isRestricted && !isChecked}
                                          checked={isChecked}
                                          onChange={() => togglePackFood(item)}
                                          className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-emerald-500 accent-emerald-500 focus:ring-0 disabled:opacity-40 shrink-0 cursor-pointer"
                                        />
                                        <div className="min-w-0 flex-1">
                                          <span className={`block truncate ${isChecked ? 'text-emerald-300 font-semibold' : 'text-zinc-300'}`} title={item.name}>
                                            {item.name || 'Aliment générique'}
                                          </span>
                                          {isBrandOverride && matchedFood && (
                                            <span className="text-[10px] text-blue-400 block truncate">
                                              Personnalisé : {matchedFood.name} ({matchedFood.brand})
                                            </span>
                                          )}
                                          {isVariantMatch && matchedFood && (
                                            <span className="text-[10px] text-emerald-400/80 block truncate">
                                              Variante sélectionnée : {matchedFood.name}
                                            </span>
                                          )}
                                        </div>
                                      </label>
                                      
                                      <div className="flex items-center gap-2 shrink-0">
                                        {isRestricted ? (
                                          <span className="text-[9px] text-amber-400 font-medium bg-amber-500/10 px-1.5 py-0.5 rounded">
                                            Exclu ({restriction.reason})
                                          </span>
                                        ) : (
                                          <>
                                            <span className="text-[11px] font-semibold text-zinc-400 shrink-0">
                                              {Math.round(Number(item.kcal) || 0)} kcal
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() => setCustomizingFood(item)}
                                              title="Remplacer par un produit de marque précis"
                                              className="p-1 text-zinc-500 hover:text-amber-400 hover:bg-zinc-900 rounded transition-colors"
                                            >
                                              <ArrowRightLeft className="w-3.5 h-3.5" />
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {/* Action buttons footer (aligned firmly at the bottom of the card) */}
                            <div className="mt-auto pt-3 border-t border-zinc-800/60 flex flex-wrap items-center justify-between gap-2">
                              <button
                                onClick={() => setExpandedPackId(isExpanded ? null : pack.id)}
                                className="text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-1 shrink-0"
                              >
                                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                                {isExpanded ? 'Masquer' : 'Aperçu'}
                              </button>

                              <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                                {selectedCountInPack > 0 && (
                                  <button
                                    onClick={() => handleRemovePackFoods(pack)}
                                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors whitespace-nowrap"
                                  >
                                    Tout retirer
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={allowed.length === 0}
                                  onClick={() => handleAddPackFoods(pack)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${
                                    isAllSelected 
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' 
                                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                                  }`}
                                >
                                  {allowed.length === 0 ? (
                                    <>Incompatible régime</>
                                  ) : isAllSelected ? (
                                    <><Check className="w-3.5 h-3.5" /> Tous ajoutés</>
                                  ) : (
                                    <><Plus className="w-3.5 h-3.5" /> Tout ajouter ({allowed.length})</>
                                  )}
                                </button>
                              </div>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </section>

                  {/* ÉTAPE 2 : POUR ALLER PLUS LOIN — EXPLORER LES FAMILLES D'ALIMENTS (ACCORDÉON MASQUÉ PAR DÉFAUT) */}
                  <section className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden transition-all">
                    {/* Collapsible Accordion Header */}
                    <button
                      onClick={() => setIsExplorerOpen(prev => !prev)}
                      className="w-full p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left hover:bg-zinc-800/40 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400 shrink-0 mt-0.5 sm:mt-0">
                          <Package className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm md:text-base font-bold text-zinc-100">
                              Pour aller plus loin — Explorer les familles d’aliments
                            </h3>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 shrink-0">
                              {filteredFoods.length} aliments
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 mt-1">
                            Recherchez parmi l'ensemble des aliments génériques sans marque par famille et critères nutritionnels.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap">
                          {isExplorerOpen ? 'Masquer le catalogue' : 'Déplier le catalogue'}
                          {isExplorerOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </span>
                      </div>
                    </button>

                    {/* Accordion Content */}
                    {isExplorerOpen && (
                      <div className="p-5 pt-2 space-y-5 border-t border-zinc-800/60 animate-in fade-in duration-200">
                        {/* Family Pills */}
                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                              <Package className="w-3.5 h-3.5 text-blue-400" /> Choisir une famille
                            </h4>
                            <button
                              onClick={() => setSelectedFamilies(['Tout'])}
                              className="text-xs text-zinc-400 hover:text-zinc-200 underline"
                            >
                              Toutes les familles
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {FAMILY_LIST.map(fam => (
                              <button
                                key={fam}
                                onClick={() => toggleArrayItem(selectedFamilies, setSelectedFamilies, fam, true, 'Tout')}
                                className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                                  selectedFamilies.includes(fam)
                                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 font-semibold'
                                    : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
                                }`}
                              >
                                {fam}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Search */}
                        <div className="relative">
                          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                          <input
                            type="text"
                            placeholder="Rechercher un aliment générique (ex: blanc de poulet, thon, skyr, avoine...)"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-11 pr-4 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 text-xs"
                          />
                          {search && (
                            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Active bubbles */}
                        {renderBubbles()}

                        {/* Collective actions bar */}
                        <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="font-bold text-zinc-300">
                              {filteredFoods.length} aliment{filteredFoods.length > 1 ? 's' : ''} générique{filteredFoods.length > 1 ? 's' : ''}
                            </span>
                            <span className="text-zinc-600">•</span>
                            <span className={`font-semibold ${
                              visibleSelectedCount === filteredFoods.length && filteredFoods.length > 0
                                ? 'text-emerald-400'
                                : visibleSelectedCount > 0
                                  ? 'text-blue-400'
                                  : 'text-zinc-500'
                            }`}>
                              {visibleSelectedCount === filteredFoods.length && filteredFoods.length > 0
                                ? `Tous sélectionnés (${visibleSelectedCount}/${filteredFoods.length})`
                                : visibleSelectedCount > 0
                                  ? `${visibleSelectedCount} sur ${filteredFoods.length} sélectionnés`
                                  : `0 sélectionné`}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={handleSelectAllVisible}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Tout sélectionner ({filteredFoods.length})
                            </button>
                            <button
                              onClick={handleDeselectAllVisible}
                              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-semibold transition-colors"
                            >
                              Tout désélectionner
                            </button>
                          </div>
                        </div>

                        {/* Generic Foods Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {filteredFoods.slice(0, 80).map(f => {
                            const matchedFood = findSelectedFoodMatch(f, allowedFoods, validFoodsMap);
                            const isSelected = Boolean(matchedFood);
                            const customizedBrandFood = matchedFood && matchedFood.foodType !== 'generic' ? matchedFood : null;
                            const variantGenericFood = matchedFood && matchedFood.foodType === 'generic' && matchedFood.id !== f.id ? matchedFood : null;
                            const restriction = checkFoodRestriction(f, currentUser?.settings);
                            const isRestricted = !restriction.compliant;

                            return (
                              <div 
                                key={f.id} 
                                className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                                  isSelected
                                    ? 'bg-emerald-950/20 border-emerald-500/40 shadow-sm' 
                                    : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                                }`}
                              >
                                <div>
                                  <div className="flex items-start justify-between mb-2 gap-2">
                                    <div className="flex items-start gap-2 min-w-0 flex-1">
                                      <input
                                        type="checkbox"
                                        checked={isSelected}
                                        disabled={isRestricted && !isSelected}
                                        onChange={() => togglePackFood(f)}
                                        className="mt-0.5 w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-emerald-500 accent-emerald-500 focus:ring-0 disabled:opacity-40 shrink-0 cursor-pointer"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <h4 className={`font-bold text-sm leading-snug break-words ${isSelected ? 'text-emerald-300' : 'text-zinc-100'}`}>
                                          {f.name}
                                        </h4>
                                        {customizedBrandFood && (
                                          <p className="text-[11px] text-blue-400 font-medium truncate mt-0.5">
                                            Personnalisé : {customizedBrandFood.name} ({customizedBrandFood.brand})
                                          </p>
                                        )}
                                        {variantGenericFood && (
                                          <p className="text-[11px] text-emerald-400/80 font-medium truncate mt-0.5">
                                            Variante : {variantGenericFood.name}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <span className="text-[9px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0 mt-0.5">
                                      Générique Ciqual
                                    </span>
                                  </div>

                                  <div className="text-xs text-zinc-400 mb-3 flex flex-wrap gap-x-2 gap-y-1 items-center">
                                    {f.preparationState && (
                                      <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono text-[10px]">
                                        {f.preparationState}
                                      </span>
                                    )}
                                    <span className="text-zinc-500">{f.family}</span>
                                    {isRestricted && (
                                      <span className="text-[10px] text-amber-400 font-medium bg-amber-500/10 px-1.5 py-0.5 rounded">
                                        Exclu ({restriction.reason})
                                      </span>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center justify-between mt-2 pt-3 border-t border-zinc-800/60">
                                  <div className="flex gap-3 text-xs">
                                    <div className="flex flex-col">
                                      <span className="text-zinc-100 font-bold">{Math.round(Number(f.kcal) || 0)}</span>
                                      <span className="text-zinc-500 text-[9px] uppercase">kcal</span>
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="text-blue-400 font-bold">{Number(f.protein).toFixed(1).replace(/\.0$/, '')}g</span>
                                      <span className="text-zinc-500 text-[9px] uppercase">P</span>
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="text-yellow-400 font-bold">{Number(f.carbs).toFixed(1).replace(/\.0$/, '')}g</span>
                                      <span className="text-zinc-500 text-[9px] uppercase">G</span>
                                    </div>
                                    <div className="flex flex-col">
                                      <span className="text-red-400 font-bold">{Number(f.fat).toFixed(1).replace(/\.0$/, '')}g</span>
                                      <span className="text-zinc-500 text-[9px] uppercase">L</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => setCustomizingFood(f)}
                                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors flex items-center gap-1"
                                      title="Choisir une marque ou enseigne pour ce générique"
                                    >
                                      <Store className="w-3.5 h-3.5 text-amber-400" />
                                      <span className="hidden sm:inline">Marque</span>
                                    </button>

                                    <button 
                                      onClick={() => togglePackFood(f)}
                                      disabled={isRestricted && !isSelected}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                                        isSelected
                                          ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/40' 
                                          : isRestricted
                                            ? 'bg-zinc-800/50 text-zinc-600 cursor-not-allowed'
                                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                                      }`}
                                    >
                                      {isSelected ? <><Check className="w-3.5 h-3.5"/> Sélectionné</> : 'Sélectionner'}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {filteredFoods.length > 80 && (
                            <div className="col-span-full text-center py-4 text-zinc-500 text-xs bg-zinc-900 rounded-xl border border-zinc-800">
                              {filteredFoods.length - 80} autres résultats. Utilisez la recherche ou les filtres pour affiner.
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                </div>
              ) : (
                /* ---------------------------------------------------- */
                /* MODE 2 : PAR MARQUES & ENSEIGNES                     */
                /* ---------------------------------------------------- */
                <div className="space-y-6">
                  {/* QUESTION ENSEIGNES VISIBLE */}
                  <section className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400">
                          <Store className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                            Dans quelle enseigne fais-tu tes courses ?
                          </h3>
                          <p className="text-xs text-zinc-400">
                            Sélectionnez une ou plusieurs enseignes pour afficher leurs références (aucun produit n'est ajouté automatiquement).
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {SHOP_LIST.map(shop => {
                        const isSelected = selectedShops.includes(shop);
                        return (
                          <button
                            key={shop}
                            onClick={() => {
                              toggleArrayItem(selectedShops, setSelectedShops, shop, true, 'Toutes les enseignes');
                              let updatedShops = isSelected 
                                ? selectedShops.filter(s => s !== shop) 
                                : shop === 'Toutes les enseignes' ? ['Toutes les enseignes'] : [...selectedShops.filter(s => s !== 'Toutes les enseignes'), shop];
                              if (updatedShops.length === 0) updatedShops = ['Toutes les enseignes'];
                              if (currentUser) {
                                updateUser(currentUser.id, {
                                  settings: { ...currentUser.settings, shops: updatedShops }
                                });
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                              isSelected
                                ? 'bg-blue-600 text-white shadow-sm'
                                : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                            }`}
                          >
                            {shop}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* FAMILLES ET RECHERCHE */}
                  <section className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {FAMILY_LIST.map(fam => (
                        <button
                          key={fam}
                          onClick={() => toggleArrayItem(selectedFamilies, setSelectedFamilies, fam, true, 'Tout')}
                          className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                            selectedFamilies.includes(fam)
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 font-semibold'
                              : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          {fam}
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <input
                        type="text"
                        placeholder="Rechercher par marque, produit ou enseigne (Fleury Michon, Herta, Danone, Carrefour...)"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-11 pr-4 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-blue-500 text-xs"
                      />
                      {search && (
                        <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {renderBubbles()}

                    {/* Actions bar */}
                    <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-zinc-300">
                          {filteredFoods.length} produit{filteredFoods.length > 1 ? 's' : ''} de marque
                        </span>
                        <span className="text-zinc-600">•</span>
                        <span className={`font-semibold ${
                          visibleSelectedCount === filteredFoods.length && filteredFoods.length > 0
                            ? 'text-blue-400'
                            : visibleSelectedCount > 0
                              ? 'text-emerald-400'
                              : 'text-zinc-500'
                        }`}>
                          {visibleSelectedCount} sélectionnés
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleSelectAllVisible}
                          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Tout sélectionner ({filteredFoods.length})
                        </button>
                        <button
                          onClick={handleDeselectAllVisible}
                          className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-semibold transition-colors"
                        >
                          Tout désélectionner
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* Branded Foods Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredFoods.slice(0, 80).map(f => {
                      const isSelected = allowedFoods.includes(f.id);
                      return (
                        <div 
                          key={f.id} 
                          className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                            isSelected
                              ? 'bg-blue-950/20 border-blue-500/40 shadow-sm' 
                              : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between mb-2 gap-2">
                              <h4 className="font-bold text-zinc-100 text-sm leading-snug break-words flex-1">{f.name}</h4>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0 mt-0.5">
                                {f.brand || 'Marque'}
                              </span>
                            </div>

                            <div className="text-xs text-zinc-400 mb-3 flex flex-wrap gap-x-2 gap-y-1 items-center">
                              {f.shop && f.shop !== 'Général' && (
                                <span className="text-emerald-400 font-medium">{f.shop}</span>
                              )}
                              <span className="text-zinc-500">• {f.family}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mt-2 pt-3 border-t border-zinc-800/60">
                            <div className="flex gap-3 text-xs">
                              <div className="flex flex-col">
                                <span className="text-zinc-100 font-bold">{Math.round(Number(f.kcal) || 0)}</span>
                                <span className="text-zinc-500 text-[9px] uppercase">kcal</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-blue-400 font-bold">{Number(f.protein).toFixed(1).replace(/\.0$/, '')}g</span>
                                <span className="text-zinc-500 text-[9px] uppercase">P</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-yellow-400 font-bold">{Number(f.carbs).toFixed(1).replace(/\.0$/, '')}g</span>
                                <span className="text-zinc-500 text-[9px] uppercase">G</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-red-400 font-bold">{Number(f.fat).toFixed(1).replace(/\.0$/, '')}g</span>
                                <span className="text-zinc-500 text-[9px] uppercase">L</span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleRevertToGeneric(f)}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors flex items-center gap-1"
                                title="Revenir à l'équivalent générique sans marque"
                              >
                                <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-400" />
                                <span className="hidden sm:inline">Générique</span>
                              </button>

                              <button 
                                onClick={() => toggleSelection(f.id, 'food')}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                                  isSelected
                                    ? 'bg-blue-600 text-white hover:bg-blue-500' 
                                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                                }`}
                              >
                                {isSelected ? <><Check className="w-3.5 h-3.5"/> Sélectionné</> : 'Sélectionner'}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {filteredFoods.length > 80 && (
                      <div className="col-span-full text-center py-4 text-zinc-500 text-xs bg-zinc-900 rounded-xl border border-zinc-800">
                        {filteredFoods.length - 80} autres résultats. Utilisez la recherche pour affiner.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB: PREP MY MEAL */}
          {tab === 'pmm' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Rechercher un plat Prep My Meal..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-sm"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => syncAllowedPmms(prepMyMeals.map(p => p.id))}
                    className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" /> Tout sélectionner ({prepMyMeals.length})
                  </button>
                  <button
                    onClick={() => syncAllowedPmms([])}
                    className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-bold rounded-xl transition-colors"
                  >
                    Tout désélectionner
                  </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPmms.map(p => {
                  const isSelected = allowedPmms.includes(p.id);
                  return (
                    <div key={p.id} className={`p-4 rounded-xl border transition-all ${isSelected ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'}`}>
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-bold text-zinc-100 text-sm">{p.name}</h4>
                        <button 
                          onClick={() => toggleSelection(p.id, 'pmm')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                            isSelected ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }`}
                        >
                          {isSelected ? <><Check className="w-3.5 h-3.5"/> Sélectionné</> : 'Sélectionner'}
                        </button>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-zinc-400">
                        <span className="flex items-center gap-1"><Package className="w-3.5 h-3.5 text-zinc-500"/> {p.ranking}</span>
                        <span>{p.kcal} kcal</span>
                        <span>{p.protein}g P</span>
                        <span>{p.carbs}g G</span>
                        <span>{p.fat}g L</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB: COMPLÉMENTS */}
          {tab === 'sup' && (
            <div className="space-y-6">
              {/* ÉTAPE 1 : SÉLECTION RAPIDE — PACKS DE COMPLÉMENTS */}
              <section className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800/80">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400">
                      <Pill className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-zinc-100">
                          Sélection rapide — Tes packs de compléments
                        </h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          Synergies ciblées
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Des associations scientifiquement validées, personnalisées selon tes réponses et tes objectifs prioritaires.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Grille des packs de compléments */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                  {personalizedSupPacks.map(pack => {
                    const packSups = pack.targetSupplementIds
                      .map(id => supplements.find(s => s.id === id))
                      .filter((s): s is Supplement => !!s);
                    
                    const selectedCountInPack = pack.targetSupplementIds.filter(id => allowedSups.includes(id)).length;
                    const isAllSelected = pack.targetSupplementIds.length > 0 && selectedCountInPack === pack.targetSupplementIds.length;
                    const isExpanded = expandedSupPackId === pack.id;

                    return (
                      <div
                        key={pack.id}
                        className={`p-4 rounded-xl border flex flex-col justify-between h-full transition-all ${
                          pack.badge
                            ? 'bg-zinc-900/90 border-purple-500/30 ring-1 ring-purple-500/20'
                            : 'bg-zinc-950/80 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex-1 flex flex-col">
                          {/* Badge dédié sur sa propre ligne supérieure pour ne jamais empiéter sur le titre */}
                          {pack.badge && (
                            <div className="mb-2">
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                <Sparkles className="w-3 h-3 text-purple-400 shrink-0" />
                                <span>{pack.badge}</span>
                              </span>
                            </div>
                          )}

                          {/* Titre avec icône dédiée */}
                          <div className="flex items-start gap-2.5 mb-2">
                            <div className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 shrink-0 mt-0.5">
                              {renderSupPackIcon(pack.iconName)}
                            </div>
                            <h4 className="font-bold text-zinc-100 text-sm leading-snug break-words flex-1">
                              {pack.title}
                            </h4>
                          </div>

                          <p className="text-xs text-zinc-400 mb-3 leading-relaxed flex-1">
                            {pack.description}
                          </p>

                          <div className="flex items-center justify-between text-xs text-zinc-500 mb-3 pb-2 border-b border-zinc-800/60">
                            <span className="font-medium text-zinc-300">{packSups.length} compléments</span>
                            <span className={`font-semibold ${selectedCountInPack > 0 ? 'text-purple-400' : 'text-zinc-500'}`}>
                              {selectedCountInPack}/{packSups.length} sélectionnés
                            </span>
                          </div>
                        </div>

                        {/* Collapsible preview */}
                        {isExpanded && (
                          <div className="mb-3 space-y-1.5 max-h-52 overflow-y-auto pr-1 custom-scrollbar bg-zinc-950 p-2.5 rounded-lg border border-zinc-800">
                            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">
                              Compléments inclus dans ce pack :
                            </span>
                            {packSups.map(sup => {
                              const isChecked = allowedSups.includes(sup.id);
                              return (
                                <div
                                  key={sup.id}
                                  className="flex items-center justify-between text-xs py-1.5 px-2 rounded hover:bg-zinc-900/60 transition-colors gap-2"
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => toggleSelection(sup.id, 'sup')}
                                      className="w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-purple-500 focus:ring-0 shrink-0 cursor-pointer"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <span className={`block truncate ${isChecked ? 'text-zinc-100 font-medium' : 'text-zinc-300'}`}>
                                        {sup.name}
                                      </span>
                                      <span className="text-[10px] text-zinc-500 block truncate">
                                        {sup.dose}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="text-right text-[11px] text-zinc-400 font-semibold shrink-0">
                                    {sup.kcal} kcal
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Action buttons footer */}
                        <div className="mt-auto pt-3 border-t border-zinc-800/60 flex flex-wrap items-center justify-between gap-2">
                          <button
                            onClick={() => setExpandedSupPackId(isExpanded ? null : pack.id)}
                            className="text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1.5 rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-1 shrink-0"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            {isExpanded ? 'Masquer' : 'Aperçu'}
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                            {selectedCountInPack > 0 && (
                              <button
                                onClick={() => handleRemoveSupPack(pack)}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition-colors whitespace-nowrap"
                              >
                                Tout retirer
                              </button>
                            )}
                            <button
                              onClick={() => handleAddSupPack(pack)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                                isAllSelected
                                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-sm'
                              }`}
                            >
                              {isAllSelected ? (
                                <><Check className="w-3.5 h-3.5" /> Tous ajoutés</>
                              ) : (
                                <><Plus className="w-3.5 h-3.5" /> Tout ajouter ({pack.targetSupplementIds.length})</>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* ÉTAPE 2 : COMPLÉMENTS RECOMMANDÉS POUR TOI */}
              <section className="bg-zinc-900/90 p-5 rounded-2xl border border-zinc-800 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-zinc-800/60">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 shrink-0 mt-0.5 sm:mt-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-zinc-100">
                          Compléments recommandés pour toi
                        </h3>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                          Recommandations ciblées
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1">
                        Suggestions prioritaires établies à partir de ton profil, de tes objectifs de séance et de ta physiologie.
                      </p>
                    </div>
                  </div>

                  {recommendedSupplements.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-zinc-400 mr-1">
                        {recommendedSupplements.length} recommandation{recommendedSupplements.length > 1 ? 's' : ''}
                      </span>
                      <button
                        onClick={handleSelectAllRecommendedSups}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-purple-600 hover:bg-purple-500 text-white shadow-sm whitespace-nowrap"
                      >
                        <Plus className="w-3.5 h-3.5" /> Tout ajouter ({recommendedSupplements.length})
                      </button>
                    </div>
                  )}
                </div>

                {/* Grille des recommandations */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 items-stretch">
                  {recommendedSupplements.map(item => {
                    const sup = item.supplement;
                    const isSelected = allowedSups.includes(sup.id);

                    return (
                      <div
                        key={sup.id}
                        className={`p-4 rounded-xl border flex flex-col justify-between h-full transition-all ${
                          isSelected
                            ? 'bg-purple-950/20 border-purple-500/40 shadow-sm'
                            : 'bg-zinc-950 border-zinc-800/80 hover:border-zinc-700'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="min-w-0 flex-1">
                              <h4 className="font-bold text-zinc-100 text-sm leading-snug break-words">{sup.name}</h4>
                              <span className="text-xs text-zinc-400 block mt-0.5">{sup.dose}</span>
                            </div>
                            <span className="text-[9px] font-semibold px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 shrink-0 mt-0.5">
                              {item.categoryTag}
                            </span>
                          </div>

                          <p className="text-[11px] text-amber-400/90 font-medium mb-3 leading-relaxed">
                            {item.reason}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-zinc-800/60 flex flex-wrap items-center justify-between gap-2 mt-auto">
                          <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                            <span className="font-bold text-zinc-200">{sup.kcal} kcal</span>
                            {sup.protein ? <span className="text-blue-400 font-semibold">{sup.protein}g P</span> : null}
                            {sup.carbs ? <span className="text-yellow-400 font-semibold">{sup.carbs}g G</span> : null}
                          </div>

                          <button
                            onClick={() => toggleSelection(sup.id, 'sup')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                              isSelected
                                ? 'bg-purple-600 text-white shadow-sm hover:bg-purple-500'
                                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                            }`}
                          >
                            {isSelected ? <><Check className="w-3.5 h-3.5" /> Sélectionné</> : <><Plus className="w-3.5 h-3.5" /> Sélectionner</>}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* ÉTAPE 3 : POUR ALLER PLUS LOIN — EXPLORER LE CATALOGUE DE COMPLÉMENTS */}
              <section className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden">
                <button
                  onClick={() => setIsSupExplorerOpen(!isSupExplorerOpen)}
                  className="w-full p-5 flex items-center justify-between text-left hover:bg-zinc-800/30 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-zinc-800 border border-zinc-700/80 rounded-xl text-zinc-300">
                      <Package className="w-5 h-5 text-purple-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-zinc-100">
                          Pour aller plus loin — Explorer le catalogue de compléments
                        </h3>
                        <span className="text-xs text-zinc-500 font-medium hidden sm:inline">
                          ({supplements.length} références disponibles)
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Parcourir tous les compléments par famille physiologique (vitamines, acides aminés, créatine, etc.) ou via le moteur de recherche.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-purple-400 font-semibold hidden md:inline">
                      {isSupExplorerOpen ? 'Replier le catalogue' : 'Déplier le catalogue'}
                    </span>
                    <div className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400">
                      {isSupExplorerOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </div>
                </button>

                {isSupExplorerOpen && (
                  <div className="p-5 pt-0 border-t border-zinc-800/80 space-y-4 mt-4">
                    {/* Filtres par famille physiologique */}
                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
                        Familles physiologiques
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {SUP_EXPLORER_FAMILIES.map(fam => {
                          const isSelected = selectedSupFamily === fam;
                          return (
                            <button
                              key={fam}
                              onClick={() => setSelectedSupFamily(fam)}
                              className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                                isSelected
                                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30 font-semibold'
                                  : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700'
                              }`}
                            >
                              {fam}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recherche */}
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                      <input
                        type="text"
                        placeholder="Rechercher un complément (créatine, collagène, magnésium, oméga 3, whey...)"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 pl-11 pr-4 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500 text-xs"
                      />
                      {search && (
                        <button
                          onClick={() => setSearch('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Actions collectives */}
                    <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-zinc-300">
                          {filteredSups.length} référence{filteredSups.length > 1 ? 's' : ''} trouvée{filteredSups.length > 1 ? 's' : ''}
                        </span>
                        <span className="text-zinc-600">•</span>
                        <span className="text-purple-400 font-semibold">
                          {filteredSups.filter(s => allowedSups.includes(s.id)).length} sélectionnés
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleSelectAllVisibleSups}
                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1 shadow-sm"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Tout sélectionner ({filteredSups.length})
                        </button>
                        <button
                          onClick={handleDeselectAllVisibleSups}
                          className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-semibold transition-colors"
                        >
                          Tout désélectionner
                        </button>
                      </div>
                    </div>

                    {/* Grille du catalogue complet */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {filteredSups.map(s => {
                        const isSelected = allowedSups.includes(s.id);
                        const family = getSupplementFamily(s);

                        return (
                          <div
                            key={s.id}
                            className={`p-3.5 rounded-xl border flex flex-col justify-between transition-all ${
                              isSelected
                                ? 'bg-purple-950/20 border-purple-500/40 shadow-sm'
                                : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2 gap-2">
                              <div className="min-w-0 flex-1">
                                <h4 className="font-bold text-zinc-100 text-xs sm:text-sm truncate">{s.name}</h4>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[10px] text-zinc-400">{s.dose}</span>
                                  <span className="text-zinc-600">•</span>
                                  <span className="text-[10px] text-purple-400 font-medium">{family}</span>
                                </div>
                              </div>

                              <button
                                onClick={() => toggleSelection(s.id, 'sup')}
                                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 shrink-0 ${
                                  isSelected
                                    ? 'bg-purple-600 text-white shadow-sm hover:bg-purple-500'
                                    : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                                }`}
                              >
                                {isSelected ? <><Check className="w-3 h-3" /> Ajouté</> : <><Plus className="w-3 h-3" /> Ajouter</>}
                              </button>
                            </div>

                            <div className="flex items-center gap-3 text-[11px] text-zinc-400 pt-2 border-t border-zinc-900 mt-1">
                              <span className="font-semibold text-zinc-200">{s.kcal} kcal</span>
                              {s.protein ? <span className="text-blue-400">{s.protein}g P</span> : null}
                              {s.carbs ? <span className="text-yellow-400">{s.carbs}g G</span> : null}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            </div>
          )}

        </div>

        {/* SIDEBAR: MES SÉLECTIONS */}
        <div className="lg:col-span-1">
          <div className="sticky top-6 flex flex-col gap-4">
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col h-[calc(100vh-100px)]">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-zinc-800 shrink-0">
                <div className="flex items-center gap-2">
                  {tab === 'sup' ? (
                    <Pill className="w-5 h-5 text-purple-400" />
                  ) : tab === 'pmm' ? (
                    <UtensilsCrossed className="w-5 h-5 text-emerald-500" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  )}
                  <h3 className="font-bold text-base text-zinc-100">
                    {tab === 'sup' ? 'Mes compléments' : tab === 'pmm' ? 'Mes Prep My Meal' : 'Mes aliments'}
                  </h3>
                </div>

                {tab === 'sup' ? (
                  selectedSupObjects.length > 0 && (
                    <button
                      onClick={handleClearAllSelectedSups}
                      className="text-xs text-zinc-500 hover:text-red-400 transition-colors p-1"
                      title="Vider toutes les sélections de compléments"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )
                ) : tab === 'pmm' ? (
                  allowedPmms.length > 0 && (
                    <button
                      onClick={() => syncAllowedPmms([])}
                      className="text-xs text-zinc-500 hover:text-red-400 transition-colors p-1"
                      title="Vider les Prep My Meal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )
                ) : (
                  selectedFoodObjects.length > 0 && (
                    <button
                      onClick={handleClearAllSelectedFoods}
                      className="text-xs text-zinc-500 hover:text-red-400 transition-colors p-1"
                      title="Vider toutes les sélections d'aliments"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )
                )}
              </div>

              {/* Counter summary bar */}
              <div className="py-2.5 px-3 bg-zinc-950 rounded-xl border border-zinc-800/80 my-3 shrink-0 flex items-center justify-between">
                <span className="text-xs text-zinc-400 font-medium">Total sélectionnés</span>
                {tab === 'sup' ? (
                  <span className="text-xs font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20">
                    {selectedSupObjects.length} complément{selectedSupObjects.length > 1 ? 's' : ''}
                  </span>
                ) : tab === 'pmm' ? (
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    {selectedPmmObjects.length} plat{selectedPmmObjects.length > 1 ? 's' : ''}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    {selectedFoodObjects.length} aliment{selectedFoodObjects.length > 1 ? 's' : ''}
                  </span>
                )}
              </div>

              {/* Internal Search in selections */}
              {((tab === 'sup' && selectedSupObjects.length > 5) || 
                (tab === 'foods' && selectedFoodObjects.length > 5) ||
                (tab === 'pmm' && selectedPmmObjects.length > 5)) && (
                <div className="mb-3 shrink-0 space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Filtrer mes sélections..."
                      value={selectionSearch}
                      onChange={(e) => setSelectionSearch(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg py-1.5 pl-8 pr-6 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                    />
                    {selectionSearch && (
                      <button 
                        onClick={() => setSelectionSearch('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* SCROLLABLE LIST OF ALL SELECTED ITEMS */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-5 custom-scrollbar min-h-0">
                
                {/* TAB === 'SUP': Prioritize supplements */}
                {tab === 'sup' ? (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                          Compléments sélectionnés ({selectedSupObjects.length})
                        </h4>
                      </div>
                      {selectedSupObjects.length === 0 ? (
                        <div className="p-4 bg-zinc-950/60 rounded-xl border border-zinc-800/60 text-center">
                          <p className="text-xs text-zinc-500 italic">Aucun complément sélectionné.</p>
                          <p className="text-[11px] text-zinc-600 mt-1">Choisissez un pack de compléments ou explorez le catalogue.</p>
                        </div>
                      ) : filteredSelectedSupObjects.length === 0 ? (
                        <p className="text-xs text-zinc-500 italic py-2 text-center">Aucun complément ne correspond à la recherche.</p>
                      ) : (
                        <ul className="space-y-2">
                          {filteredSelectedSupObjects.map(sup => (
                            <li 
                              key={sup.id} 
                              className="text-xs p-2.5 rounded-xl border flex items-center justify-between gap-2 bg-purple-950/15 border-purple-900/30 hover:border-purple-700/50 transition-colors"
                            >
                              <div className="truncate pr-2">
                                <span className="text-zinc-100 font-semibold block truncate">{sup.name}</span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[10px] text-zinc-400">{sup.dose}</span>
                                  <span className="text-zinc-600">•</span>
                                  <span className="text-[10px] text-purple-400 font-medium">{getSupplementFamily(sup)}</span>
                                  <span className="text-zinc-600">•</span>
                                  <span className="text-[10px] text-zinc-400">{sup.kcal} kcal</span>
                                </div>
                              </div>
                              <button 
                                onClick={() => toggleSelection(sup.id, 'sup')} 
                                className="text-zinc-500 hover:text-red-400 p-1 rounded hover:bg-zinc-900 transition-colors shrink-0"
                                title="Retirer ce complément"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {/* Aperçu succinct des autres sélections */}
                    {(selectedFoodObjects.length > 0 || allowedPmms.length > 0) && (
                      <div className="pt-3 border-t border-zinc-800/60 space-y-2">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                          Autres sélections actives
                        </span>
                        <div className="flex flex-wrap gap-2 text-xs">
                          {selectedFoodObjects.length > 0 && (
                            <button
                              onClick={() => setTab('foods')}
                              className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200"
                            >
                              🥗 {selectedFoodObjects.length} aliments
                            </button>
                          )}
                          {allowedPmms.length > 0 && (
                            <button
                              onClick={() => setTab('pmm')}
                              className="px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200"
                            >
                              🍱 {allowedPmms.length} Prep My Meal
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : tab === 'pmm' ? (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-wider">
                          Prep My Meal sélectionnés ({selectedPmmObjects.length})
                        </h4>
                      </div>
                      {selectedPmmObjects.length === 0 ? (
                        <div className="p-4 bg-zinc-950/60 rounded-xl border border-zinc-800/60 text-center">
                          <p className="text-xs text-zinc-500 italic">Aucun plat Prep My Meal sélectionné.</p>
                          <p className="text-[11px] text-zinc-600 mt-1">Sélectionnez vos barquettes favorites.</p>
                        </div>
                      ) : (
                        <ul className="space-y-2">
                          {filteredSelectedPmmObjects.map(p => (
                            <li key={p.id} className="text-xs bg-zinc-950 p-2.5 rounded-xl border border-zinc-800 flex justify-between items-center group">
                              <div className="truncate pr-2">
                                <span className="text-zinc-200 font-semibold truncate block">{p.name}</span>
                                <span className="text-[10px] text-zinc-500">{p.kcal} kcal • {p.protein}g P</span>
                              </div>
                              <button 
                                onClick={() => toggleSelection(p.id, 'pmm')} 
                                className="text-zinc-500 hover:text-red-400 p-1 rounded hover:bg-zinc-900 transition-colors shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                        Aliments ({selectedFoodObjects.length})
                      </h4>
                    </div>
                    
                    {selectedFoodObjects.length === 0 ? (
                      <div className="p-4 bg-zinc-950/60 rounded-xl border border-zinc-800/60 text-center">
                        <p className="text-xs text-zinc-500 italic">Aucun aliment sélectionné.</p>
                        <p className="text-[11px] text-zinc-600 mt-1">Utilisez la sélection rapide générique ou parcourez la base.</p>
                      </div>
                    ) : filteredSelectedFoodObjects.length === 0 ? (
                      <p className="text-xs text-zinc-500 italic py-2 text-center">Aucun aliment ne correspond au filtre de recherche.</p>
                    ) : (
                      <ul className="space-y-2">
                        {filteredSelectedFoodObjects.map(food => {
                          const isGeneric = food.foodType === 'generic' || !food.brand || food.brand === 'Générique';
                          return (
                            <li 
                              key={food.id} 
                              className={`text-xs p-2.5 rounded-xl border flex flex-col gap-1.5 group transition-colors ${
                                isGeneric 
                                  ? 'bg-zinc-950 border-zinc-800/80 hover:border-zinc-700' 
                                  : 'bg-blue-950/10 border-blue-900/30 hover:border-blue-700/50'
                              }`}
                            >
                              <div className="flex justify-between items-start">
                                <div className="truncate pr-2">
                                  <span className="text-zinc-100 font-semibold block truncate">{food.name}</span>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    {isGeneric ? (
                                      <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                                        Générique Ciqual
                                      </span>
                                    ) : (
                                      <span className="text-[9px] text-blue-300 font-bold bg-blue-500/10 px-1.5 py-0.2 rounded border border-blue-500/20">
                                        {food.brand || 'Marque'} {food.shop && food.shop !== 'Général' ? `• ${food.shop}` : ''}
                                      </span>
                                    )}
                                    <span className="text-[10px] text-zinc-500">
                                      {Math.round(Number(food.kcal) || 0)} kcal • {Number(food.protein).toFixed(1).replace(/\.0$/, '')}g P
                                    </span>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => toggleSelection(food.id, 'food')} 
                                  className="text-zinc-500 hover:text-red-400 p-1 rounded hover:bg-zinc-900 transition-colors shrink-0"
                                  title="Retirer cet aliment"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {/* Remplacement / Revert controls */}
                              <div className="pt-1.5 border-t border-zinc-900 flex justify-end gap-1">
                                {isGeneric ? (
                                  <button
                                    type="button"
                                    onClick={() => setCustomizingFood(food)}
                                    className="text-[10px] font-semibold text-amber-400/90 hover:text-amber-300 flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 transition-colors"
                                  >
                                    <Store className="w-3 h-3" />
                                    Choisir une marque
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleRevertToGeneric(food)}
                                    className="text-[10px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/5 hover:bg-emerald-500/10 border border-emerald-500/20 transition-colors"
                                  >
                                    <ArrowRightLeft className="w-3 h-3" />
                                    Revenir au générique
                                  </button>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}

              </div>

              {/* Save choices button */}
              <div className="pt-3 border-t border-zinc-800 mt-3 shrink-0">
                <button 
                  onClick={handleSaveChanges}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-950/50 text-xs flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  Enregistrer les choix
                </button>
              </div>

            </div>

          </div>
        </div>

      </div>

      {/* MODAL : REMPLACER UN ALIMENT GÉNÉRIQUE PAR UN PRODUIT COMMERCIAL DE MARQUE */}
      {customizingFood && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-zinc-800 shrink-0">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider block">
                  Personnalisation facultative
                </span>
                <h3 className="text-xl font-bold text-zinc-50 mt-1">
                  Choisir une marque pour "{customizingFood.name}"
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Sélectionnez le produit commercial exact que vous achetez pour adapter automatiquement vos valeurs nutritionnelles.
                </p>
              </div>
              <button 
                onClick={() => setCustomizingFood(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current generic reference summary */}
            <div className="p-3.5 bg-zinc-950 rounded-xl border border-zinc-800 shrink-0 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider block font-bold">Référence générique actuelle :</span>
                <span className="text-sm font-semibold text-zinc-200">{customizingFood.name}</span>
                {customizingFood.ciqualCode && (
                  <span className="text-[11px] text-emerald-400 ml-2">(Ciqual #{customizingFood.ciqualCode})</span>
                )}
              </div>
              <div className="text-right text-xs">
                <span className="text-zinc-100 font-bold">{Math.round(Number(customizingFood.kcal) || 0)} kcal</span>
                <span className="text-zinc-500 block">{Number(customizingFood.protein).toFixed(1).replace(/\.0$/, '')}g P • {Number(customizingFood.carbs).toFixed(1).replace(/\.0$/, '')}g G • {Number(customizingFood.fat).toFixed(1).replace(/\.0$/, '')}g L</span>
              </div>
            </div>

            {/* Filters in modal */}
            <div className="space-y-3 shrink-0">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Filtrer les marques (Fleury Michon, Herta, Danone...)"
                  value={brandSearchModal}
                  onChange={(e) => setBrandSearchModal(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2 pl-10 pr-4 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Shop tabs */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => setModalShopFilter('Tout')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                    modalShopFilter === 'Tout' ? 'bg-amber-500 text-zinc-950 font-bold' : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  Toutes ({modalAlternatives.allAlternatives.length})
                </button>
                {selectedShops.filter(s => s !== 'Toutes les enseignes').map(shop => (
                  <button
                    key={shop}
                    onClick={() => setModalShopFilter(shop)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                      modalShopFilter === shop ? 'bg-amber-500 text-zinc-950 font-bold' : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {shop}
                  </button>
                ))}
              </div>
            </div>

            {/* Alternatives list */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 custom-scrollbar min-h-0">
              
              {/* Preferred shops section */}
              {modalAlternatives.inPreferredShops.length > 0 && modalShopFilter === 'Tout' && (
                <div>
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5" />
                    Disponible dans vos enseignes favorites ({modalAlternatives.inPreferredShops.length})
                  </h4>
                  <div className="space-y-2">
                    {modalAlternatives.inPreferredShops.map(alt => (
                      <div 
                        key={alt.id}
                        className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 hover:border-emerald-500/40 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-zinc-100">{alt.name}</span>
                            <span className="text-[10px] font-semibold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                              {alt.brand}
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-3">
                            <span className="text-emerald-400 font-medium">{alt.shop}</span>
                            <span>{Math.round(Number(alt.kcal) || 0)} kcal</span>
                            <span>{Number(alt.protein).toFixed(1).replace(/\.0$/, '')}g P</span>
                            <span>{Number(alt.carbs).toFixed(1).replace(/\.0$/, '')}g G</span>
                            <span>{Number(alt.fat).toFixed(1).replace(/\.0$/, '')}g L</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleSelectAlternative(customizingFood, alt)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors shrink-0"
                        >
                          Choisir ce produit
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Other alternatives */}
              <div>
                {modalAlternatives.inPreferredShops.length > 0 && modalShopFilter === 'Tout' && (
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 mt-4">
                    Autres marques disponibles ({modalAlternatives.inOtherShops.length})
                  </h4>
                )}
                
                {(modalShopFilter === 'Tout' ? modalAlternatives.inOtherShops : modalAlternatives.allAlternatives).length === 0 ? (
                  <div className="text-center py-8 text-zinc-500 text-xs italic">
                    Aucune marque trouvée pour ce filtre.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(modalShopFilter === 'Tout' ? modalAlternatives.inOtherShops : modalAlternatives.allAlternatives).map(alt => (
                      <div 
                        key={alt.id}
                        className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 hover:border-zinc-700 transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-zinc-100">{alt.name}</span>
                            <span className="text-[10px] font-semibold text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded">
                              {alt.brand}
                            </span>
                          </div>
                          <div className="text-[11px] text-zinc-400 mt-1 flex items-center gap-3">
                            {alt.shop && alt.shop !== 'Général' && <span>{alt.shop}</span>}
                            <span>{Math.round(Number(alt.kcal) || 0)} kcal</span>
                            <span>{Number(alt.protein).toFixed(1).replace(/\.0$/, '')}g P</span>
                            <span>{Number(alt.carbs).toFixed(1).replace(/\.0$/, '')}g G</span>
                            <span>{Number(alt.fat).toFixed(1).replace(/\.0$/, '')}g L</span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleSelectAlternative(customizingFood, alt)}
                          className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs font-bold transition-colors shrink-0"
                        >
                          Choisir ce produit
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-zinc-800 flex justify-end shrink-0">
              <button
                onClick={() => setCustomizingFood(null)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Garder la référence générique
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL AJOUT MANUEL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center shrink-0">
              <h3 className="font-bold text-xl text-zinc-100">Ajouter un aliment personnalisé</h3>
              <button onClick={() => setShowAddModal(false)} className="text-zinc-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
              
              {/* Informations générales */}
              <div className="space-y-4">
                <h4 className="text-emerald-400 font-semibold text-sm uppercase tracking-wider">Informations générales</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Nom du produit *</label>
                    <input 
                      type="text" 
                      value={newItem.name} 
                      onChange={e => setNewItem({...newItem, name: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="Ex: Blanc de poulet fermier"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Famille</label>
                    <select
                      value={newItem.family}
                      onChange={e => setNewItem({...newItem, family: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none appearance-none"
                    >
                      {FAMILY_LIST.filter(f => f !== 'Tout').map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Marque (Optionnel)</label>
                    <input 
                      type="text" 
                      value={newItem.brand} 
                      onChange={e => setNewItem({...newItem, brand: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="Ex: Fleury Michon"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Enseigne / Magasin (Optionnel)</label>
                    <input 
                      type="text" 
                      value={newItem.shop} 
                      onChange={e => setNewItem({...newItem, shop: e.target.value})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                      placeholder="Ex: Carrefour, Grand Frais..."
                    />
                  </div>
                </div>
              </div>

              {/* Valeurs nutritionnelles */}
              <div className="space-y-4">
                <h4 className="text-emerald-400 font-semibold text-sm uppercase tracking-wider flex items-center justify-between">
                  Valeurs nutritionnelles
                  <div className="flex items-center gap-2 text-zinc-100 normal-case tracking-normal">
                    <span className="text-xs text-zinc-400">Unité :</span>
                    <select
                      value={newItem.unit}
                      onChange={e => setNewItem({...newItem, unit: e.target.value})}
                      className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1 text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    >
                      <option value="100g">Pour 100g</option>
                      <option value="100ml">Pour 100ml</option>
                      <option value="portion">Par portion</option>
                    </select>
                  </div>
                </h4>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Calories (kcal)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={newItem.kcal === 0 ? '' : newItem.kcal} 
                      onChange={e => setNewItem({...newItem, kcal: Number(e.target.value)})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Protéines (g)</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.1"
                      value={newItem.protein === 0 ? '' : newItem.protein} 
                      onChange={e => setNewItem({...newItem, protein: Number(e.target.value)})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Glucides (g)</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.1"
                      value={newItem.carbs === 0 ? '' : newItem.carbs} 
                      onChange={e => setNewItem({...newItem, carbs: Number(e.target.value)})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-1">Lipides (g)</label>
                    <input 
                      type="number" 
                      min="0"
                      step="0.1"
                      value={newItem.fat === 0 ? '' : newItem.fat} 
                      onChange={e => setNewItem({...newItem, fat: Number(e.target.value)})}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-zinc-100 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-zinc-800 flex gap-3 shrink-0">
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl font-bold transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={() => {
                  const newFoodId = 'food_' + Date.now();
                  addFood({
                    ...newItem,
                    id: newFoodId,
                    foodType: 'custom',
                    shop: newItem.shop || 'Mes produits',
                  } as any);
                  toggleSelection(newFoodId, 'food');
                  setShowAddModal(false);
                  setNewItem({ name: '', brand: '', shop: '', family: 'Autres', kcal: 0, protein: 0, carbs: 0, fat: 0, unit: '100g' });
                }}
                className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 disabled:text-emerald-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-emerald-900/20 disabled:shadow-none"
                disabled={!newItem.name}
              >
                Enregistrer l'aliment
              </button>
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
};
