import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../store/AppContext';
import { 
  Package, UtensilsCrossed, Search, Plus, CheckCircle2, X, Trash2, 
  Pill, Filter, Check, Store, Info, ShoppingCart, Sparkles, Salad, 
  Sandwich, Flame, Coffee, AlertTriangle, ChevronDown, ChevronUp, RefreshCw,
  ArrowRightLeft, Building2, ExternalLink, HelpCircle, ArrowLeft, Tag,
  ShieldCheck, Dumbbell, Moon, Activity, Zap, Crosshair
} from 'lucide-react';
import { User, Food, PrepMyMeal, Supplement } from '../types';
import { 
  checkFoodRestriction, 
  getFoodPreferenceMatch 
} from '../lib/preferenceMatcher';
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
import {
  autoBalancePlan,
  analyzePlanFeasibility,
  PlanCorrectionSuggestion,
  PlanBlockerOption
} from '../lib/calculations';
import { 
  getGenericFoodsOnly, 
  getBrandAlternatives, 
  getGenericEquivalent, 
  getFoodGenericKey 
} from '../lib/genericFoodMatcher';
import { genericFoodsDB } from '../data/genericFoodsDB';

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

export const DietGenerator: React.FC<{ client: User }> = ({ client: clientProp }) => {
  const { users, currentUser, foods, prepMyMeals, supplements, updateUser } = useAppContext();
  const client = useMemo(() => users.find(u => u.id === clientProp?.id) || clientProp, [users, clientProp]);
  const isAdminOrCoach = currentUser.role === 'admin' || currentUser.role === 'coach';
  
  const [tab, setTab] = useState<'pmm' | 'foods' | 'sup'>('foods');

  // Mode de catalogue : par défaut "generic" (base générique sans marque), personnalisable en "brand"
  const [catalogMode, setCatalogMode] = useState<'generic' | 'brand'>('generic');

  // Accordéon pour le catalogue détaillé par familles en mode générique (replié par défaut)
  const [isExplorerOpen, setIsExplorerOpen] = useState(false);

  // Modal de personnalisation : remplacer un générique par une marque ou enseigne précise
  const [customizingFood, setCustomizingFood] = useState<Food | null>(null);
  const [brandSearchModal, setBrandSearchModal] = useState('');
  const [modalShopFilter, setModalShopFilter] = useState<string>('all');

  // Shared Filters
  const [search, setSearch] = useState('');
  
  // Foods Filters
  const [selectedShops, setSelectedShops] = useState<string[]>(
    client?.settings?.shops && client.settings.shops.length > 0 
      ? client.settings.shops 
      : ['Toutes les enseignes']
  );
  const [selectedFamilies, setSelectedFamilies] = useState<string[]>(['Tout']);
  const [selectedAdvanced, setSelectedAdvanced] = useState<string[]>([]);
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  
  // Sups Filters & States
  const [selectedSupBrands, setSelectedSupBrands] = useState<string[]>([]);
  const [selectedSupFamilies, setSelectedSupFamilies] = useState<string[]>(['Tout']);
  const [selectedSupFamily, setSelectedSupFamily] = useState<string>('Tout');
  const [expandedSupPackId, setExpandedSupPackId] = useState<string | null>(null);
  const [isSupExplorerOpen, setIsSupExplorerOpen] = useState(false);
  
  // Quick selection pack preview toggle states
  const [expandedPackId, setExpandedPackId] = useState<string | null>(null);

  // Sidebar internal search and category filter
  const [selectionSearch, setSelectionSearch] = useState('');
  const [selectionFamilyFilter, setSelectionFamilyFilter] = useState('Tout');
  const [confirmClearFoods, setConfirmClearFoods] = useState(false);
  
  // Feedback state
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  // Valid foods map for quick lookup (including genericFoodsDB)
  const validFoodsMap = useMemo(() => {
    const map = new Map<string, Food>();
    // 1. Generic reference foods first
    for (const gf of genericFoodsDB) {
      map.set(gf.id, gf);
    }
    // 2. All other foods
    foods.forEach(f => {
      if (f.family !== 'Compléments' && f.id !== 'f_omega3' && f.id !== 'f_whey') {
        if (!map.has(f.id)) {
          map.set(f.id, f);
        }
      }
    });
    return map;
  }, [foods]);

  const allValidFoods = useMemo<Food[]>(() => Array.from(validFoodsMap.values()), [validFoodsMap]);

  // Pure generic foods list (Ciqual reference, unbranded)
  const genericFoodsList = useMemo<Food[]>(() => {
    return getGenericFoodsOnly(allValidFoods);
  }, [allValidFoods]);

  // Selections state sanitized (strictly unique IDs that exist in validFoodsMap)
  const [allowedFoods, setAllowedFoods] = useState<string[]>(() => {
    const raw = client?.settings?.allowedFoodIds || [];
    return [...new Set(raw)].filter(id => validFoodsMap.has(id));
  });

  const [allowedPmms, setAllowedPmms] = useState<string[]>(() => {
    const pmmIds = new Set(prepMyMeals.map(p => p.id));
    const raw = client?.settings?.allowedPmmIds || [];
    return [...new Set(raw)].filter(id => pmmIds.has(id));
  });

  const [allowedSups, setAllowedSups] = useState<string[]>(() => {
    const supIds = new Set(supplements.map(s => s.id));
    const raw = client?.settings?.allowedSupplementIds || [];
    return [...new Set(raw)].filter(id => supIds.has(id));
  });

  // Re-sync if client prop updates
  useEffect(() => {
    if (client?.settings?.allowedFoodIds) {
      const sanitized = [...new Set(client.settings.allowedFoodIds)].filter(id => validFoodsMap.has(id));
      setAllowedFoods(sanitized);
    }
    if (client?.settings?.allowedPmmIds) {
      const pmmIds = new Set(prepMyMeals.map(p => p.id));
      setAllowedPmms([...new Set(client.settings.allowedPmmIds)].filter(id => pmmIds.has(id)));
    }
    if (client?.settings?.allowedSupplementIds) {
      const supIds = new Set(supplements.map(s => s.id));
      setAllowedSups([...new Set(client.settings.allowedSupplementIds)].filter(id => supIds.has(id)));
    }
    if (client?.settings?.shops && client.settings.shops.length > 0) {
      setSelectedShops(client.settings.shops);
    }
  }, [client?.id, client?.settings, validFoodsMap, prepMyMeals, supplements]);

  // Auto-sync function to update both local state and AppContext / localStorage
  const syncAllowedFoods = (newIds: string[], message?: string) => {
    const sanitized = [...new Set(newIds)].filter(id => validFoodsMap.has(id));
    setAllowedFoods(sanitized);
    if (client) {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          allowedFoodIds: sanitized,
          shops: selectedShops,
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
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
    if (client) {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          allowedPmmIds: sanitized,
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
    }
  };

  const syncAllowedSups = (newIds: string[]) => {
    const supIds = new Set(supplements.map(s => s.id));
    const sanitized = [...new Set(newIds)].filter(id => supIds.has(id));
    setAllowedSups(sanitized);
    if (client) {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          allowedSupplementIds: sanitized,
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
    }
  };

  // Explicit Save Changes button
  const handleSaveChanges = () => {
    if (client) {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          allowedFoodIds: allowedFoods,
          allowedPmmIds: allowedPmms,
          allowedSupplementIds: allowedSups,
          shops: selectedShops,
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback('Sélections et personnalisations enregistrées avec succès !');
      setTimeout(() => setSaveFeedback(null), 3000);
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
    if (type === 'supBrand') toggleArrayItem(selectedSupBrands, setSelectedSupBrands, item);
    if (type === 'supFamily') toggleArrayItem(selectedSupFamilies, setSelectedSupFamilies, item, true, 'Tout');
  };

  const clearAllFilters = () => {
    setSelectedShops(['Toutes les enseignes']);
    setSelectedFamilies(['Tout']);
    setSelectedAdvanced([]);
    setSelectedSupBrands([]);
    setSelectedSupFamilies(['Tout']);
    setOnlyRecommended(false);
    setSearch('');
  };

  // --- REPLACEMENT ACTIONS (GENERIC <-> BRAND) ---
  // Replace a generic food with a specific brand food in selections with canonical deduplication
  const handleReplaceWithBrand = (genericFood: Food, brandFood: Food) => {
    const genericKey = getFoodGenericKey(genericFood);
    const updated = allowedFoods.filter(id => {
      if (id === genericFood.id || id === brandFood.id) return false;
      const item = validFoodsMap.get(id);
      if (!item) return false;
      return getFoodGenericKey(item) !== genericKey;
    });
    updated.push(brandFood.id);
    syncAllowedFoods(
      updated, 
      `"${genericFood.name}" remplacé par "${brandFood.name}" (${brandFood.brand || 'Marque'})`
    );
    setCustomizingFood(null);
  };

  // Revert a brand food back to its generic reference food
  const handleRevertToGeneric = (brandFood: Food) => {
    const genericEquivalent = getGenericEquivalent(brandFood, genericFoodsList);
    if (!genericEquivalent) {
      const updated = allowedFoods.filter(id => id !== brandFood.id);
      syncAllowedFoods(updated);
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
    return getPersonalizedPacks(client?.settings, client?.objective);
  }, [client?.settings, client?.objective]);

  // Filtered Foods for catalog based on catalogMode ('generic' | 'brand')
  const filteredFoods = useMemo(() => {
    if (tab !== 'foods') return [];
    
    // Choose pool according to mode
    let pool: Food[];
    if (catalogMode === 'generic') {
      pool = genericFoodsList;
    } else {
      pool = allValidFoods.filter(f => f.foodType !== 'generic' && f.brand && f.brand !== 'Générique');
    }

    const result = pool.filter((f: Food) => {
      // 1. Search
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
          if (!match && !combined.includes(w)) return false;
        }
      }

      // 2. Shop Logic (only applied when in brand mode and specific shops are chosen)
      if (catalogMode === 'brand' && !selectedShops.includes('Toutes les enseignes')) {
        let matchShop = false;
        for (const shop of selectedShops) {
          if (shop !== 'Général' && f.shop?.toLowerCase().includes(shop.toLowerCase())) {
            matchShop = true;
            break;
          }
        }
        if (!matchShop) return false;
      }

      // 3. Family Logic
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

      // 4. Advanced
      if (selectedAdvanced.length > 0) {
        for (const adv of selectedAdvanced) {
          if (adv === 'Riche en protéines' && f.protein < 15 && f.dominantMacro !== 'Protéines') return false;
          if (adv === 'Faible en calories' && f.kcal > 50) return false;
          if (adv === 'Sans sucres ajoutés' && f.sugar && f.sugar > 5) return false;
        }
      }

      // 5. Only Recommended by Preferences
      if (onlyRecommended) {
        const match = getFoodPreferenceMatch(f, client?.settings);
        if (!match.isRecommended && match.score < 2) return false;
      }

      return true;
    });

    if (search) {
      const s = search.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
      result.sort((a, b) => {
        const aName = (a.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const bName = (b.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (aName === s && bName !== s) return -1;
        if (bName === s && aName !== s) return 1;
        if (aName.startsWith(s) && !bName.startsWith(s)) return -1;
        if (bName.startsWith(s) && !aName.startsWith(s)) return 1;
        return aName.localeCompare(bName);
      });
    } else {
      // Sort with recommended foods first if client preferences exist
      result.sort((a, b) => {
        const scoreA = getFoodPreferenceMatch(a, client?.settings).score;
        const scoreB = getFoodPreferenceMatch(b, client?.settings).score;
        if (scoreB !== scoreA) return scoreB - scoreA;
        return (a.name || '').localeCompare(b.name || '');
      });
    }

    return result;
  }, [allValidFoods, genericFoodsList, catalogMode, tab, search, selectedShops, selectedFamilies, selectedAdvanced, onlyRecommended, client?.settings]);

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
      client?.settings,
      client?.bilanDeForme as any,
      client?.objective || client?.settings?.dietIntensity,
      client?.sportQuestionnaire
    );
  }, [client?.settings, client?.bilanDeForme, client?.objective, client?.settings?.dietIntensity, client?.sportQuestionnaire]);

  // Individual Recommended Supplements
  const recommendedSupplements = useMemo(() => {
    return getRecommendedSupplements(
      supplements,
      client?.settings,
      client?.bilanDeForme as any,
      client?.objective || client?.settings?.dietIntensity,
      client?.sportQuestionnaire
    );
  }, [supplements, client?.settings, client?.bilanDeForme, client?.objective, client?.settings?.dietIntensity, client?.sportQuestionnaire]);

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

  // Toggle individual selection
  const toggleSelection = (id: string, type: 'food' | 'pmm' | 'sup') => {
    if (type === 'food') {
      const isSelected = allowedFoods.includes(id);
      const updated = isSelected ? allowedFoods.filter(i => i !== id) : [...allowedFoods, id];
      syncAllowedFoods(updated);
    } else if (type === 'pmm') {
      const isSelected = allowedPmms.includes(id);
      const updated = isSelected ? allowedPmms.filter(i => i !== id) : [...allowedPmms, id];
      syncAllowedPmms(updated);
    } else if (type === 'sup') {
      const isSelected = allowedSups.includes(id);
      const updated = isSelected ? allowedSups.filter(i => i !== id) : [...allowedSups, id];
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

  // --- Collective Actions ---
  // Select All visible foods (respecting allergies / strict exclusions)
  const handleSelectAllVisibleFoods = () => {
    const compatibleVisibleIds: string[] = [];
    let skippedCount = 0;

    for (const food of filteredFoods) {
      const check = checkFoodRestriction(food, client?.settings);
      if (check.compliant) {
        compatibleVisibleIds.push(food.id);
      } else {
        skippedCount++;
      }
    }

    const merged = [...new Set([...allowedFoods, ...compatibleVisibleIds])];
    syncAllowedFoods(
      merged, 
      skippedCount > 0 
        ? `${compatibleVisibleIds.length} aliments ajoutés (${skippedCount} exclus car incompatibles avec vos restrictions)` 
        : `${compatibleVisibleIds.length} aliments ajoutés aux sélections`
    );
  };

  // Deselect All visible foods
  const handleDeselectAllVisibleFoods = () => {
    if (catalogMode === 'generic') {
      const idsToRemove = new Set<string>();
      filteredFoods.forEach(f => {
        getMatchingSelectedIds(f, allowedFoods, validFoodsMap).forEach(id => idsToRemove.add(id));
      });
      const updated = allowedFoods.filter(id => !idsToRemove.has(id));
      syncAllowedFoods(updated, `${filteredFoods.length} aliments retirés`);
      return;
    }
    const visibleIdsSet = new Set(filteredFoods.map(f => f.id));
    const updated = allowedFoods.filter(id => !visibleIdsSet.has(id));
    syncAllowedFoods(updated, `${filteredFoods.length} aliments retirés`);
  };

  // Pack actions with canonical deduplication (never duplicate foods or inflate counters)
  const handleAddPackFoods = (pack: PersonalizedPack) => {
    const { allowed } = resolvePersonalizedPackFoods(pack, genericFoodsList, client?.settings);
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
    const { allMatched } = resolvePersonalizedPackFoods(pack, genericFoodsList, client?.settings);
    const packCanonicalKeys = new Set(allMatched.map(f => getFoodCanonicalIdentity(f).canonicalKey));
    const updated = allowedFoods.filter(id => {
      const f = validFoodsMap.get(id);
      if (!f) return false;
      const { canonicalKey } = getFoodCanonicalIdentity(f);
      return !packCanonicalKeys.has(canonicalKey);
    });
    syncAllowedFoods(updated, `Pack "${pack.title}" retiré de vos sélections.`);
  };

  // Clear all selected foods (in-app confirm)
  const handleClearAllSelectedFoods = () => {
    syncAllowedFoods([], 'Toutes vos sélections d\'aliments ont été vidées');
    setConfirmClearFoods(false);
  };

  // Sidebar list of selected foods
  const selectedFoodObjects = useMemo(() => {
    return allowedFoods
      .map(id => validFoodsMap.get(id))
      .filter((f): f is Food => !!f);
  }, [allowedFoods, validFoodsMap]);

  // Filtered selected foods for the sidebar
  const filteredSelectedFoodObjects = useMemo(() => {
    return selectedFoodObjects.filter(f => {
      if (selectionSearch) {
        const s = selectionSearch.toLowerCase();
        if (!f.name.toLowerCase().includes(s) && !(f.brand || '').toLowerCase().includes(s)) {
          return false;
        }
      }
      if (selectionFamilyFilter !== 'Tout') {
        if (f.family !== selectionFamilyFilter) return false;
      }
      return true;
    });
  }, [selectedFoodObjects, selectionSearch, selectionFamilyFilter]);

  // Check how many visible foods are currently selected (strictly matching rendered cards)
  const visibleSelectedCount = useMemo(() => {
    if (tab === 'foods') {
      if (catalogMode === 'generic') {
        return filteredFoods.filter(f => Boolean(findSelectedFoodMatch(f, allowedFoods, validFoodsMap))).length;
      }
      return filteredFoods.filter(f => allowedFoods.includes(f.id)).length;
    }
    if (tab === 'pmm') {
      return filteredPmms.filter(p => allowedPmms.includes(p.id)).length;
    }
    if (tab === 'sup') {
      return filteredSups.filter(s => allowedSups.includes(s.id)).length;
    }
    return 0;
  }, [tab, catalogMode, filteredFoods, filteredPmms, filteredSups, allowedFoods, allowedPmms, allowedSups, validFoodsMap]);

  // Live feasibility check against Général > Profil targets
  const liveFeasibility = useMemo(() => {
    const targetKcal = client?.settings?.baseKcal || 2000;
    const targetProt = client?.settings?.proteinTarget || 150;
    const targetCarbs = client?.settings?.carbsTarget || 0;
    const targetFats = client?.settings?.fatsTarget || 0;
    const effectivePmmId = allowedPmms.length > 0 ? 'auto' : 'sans_pmm';
    const effectiveDist = client?.settings?.pmmDistribution || 'midi_soir';

    const basePlan: any = {
      id: `preview_${client?.id || 'user'}`,
      clientId: client?.id || 'user',
      dayType: 'Training',
      prepMyMealId: effectivePmmId,
      pmmDistribution: effectiveDist,
      wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0,
      painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0,
      huileOliveG: 0, omega3Dose: 1
    };

    const effPrefs = {
      ...client?.settings,
      pmmDistribution: effectiveDist,
      allowedFoodIds: allowedFoods,
      allowedPmmIds: allowedPmms,
      allowedSupplementIds: allowedSups
    };

    const simulatedPlan = autoBalancePlan(
      basePlan,
      targetKcal,
      targetProt,
      targetCarbs,
      targetFats,
      allowedFoods,
      allValidFoods,
      prepMyMeals,
      effPrefs
    );

    return analyzePlanFeasibility(
      simulatedPlan,
      targetKcal,
      targetProt,
      targetCarbs,
      targetFats,
      allowedFoods,
      allValidFoods,
      prepMyMeals,
      supplements,
      effPrefs
    );
  }, [
    client?.id,
    client?.settings,
    allowedFoods,
    allowedPmms,
    allowedSups,
    allValidFoods,
    prepMyMeals,
    supplements
  ]);

  const activeBlocker = liveFeasibility.blockers[0] || null;
  const [selectedBlockerOptionId, setSelectedBlockerOptionId] = useState<string>('');

  useEffect(() => {
    if (activeBlocker && activeBlocker.options.length > 0) {
      setSelectedBlockerOptionId(prev =>
        activeBlocker.options.some(o => o.id === prev) ? prev : activeBlocker.options[0].id
      );
    } else {
      setSelectedBlockerOptionId('');
    }
  }, [activeBlocker?.id, activeBlocker?.options?.length]);

  const applyBlockerOption = (option: PlanBlockerOption) => {
    if (!client) return;
    if (option.actionType === 'add_food' && option.foodId) {
      const merged = Array.from(new Set([...allowedFoods, option.foodId]));
      syncAllowedFoods(merged, `Aliment ajouté : ${option.label}`);
      return;
    }
    if (option.actionType === 'switch_pmm_midi_only' || option.actionType === 'switch_pmm_soir_only') {
      const nextDist = option.actionType === 'switch_pmm_midi_only' ? 'midi_only' : 'soir_only';
      updateUser(client.id, {
        settings: {
          ...client.settings,
          pmmDistribution: nextDist,
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback(`Répartition mise à jour : ${option.label}`);
      setTimeout(() => setSaveFeedback(null), 3500);
      return;
    }
    if (option.actionType === 'remove_pmm') {
      syncAllowedPmms([]);
      setSaveFeedback('Prep My Meal retiré pour permettre un équilibrage libre.');
      setTimeout(() => setSaveFeedback(null), 3500);
      return;
    }
    if (option.actionType === 'disable_pmm_sides') {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          pmmSavorySides: 'non',
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback('Accompagnements salés Prep My Meal désactivés.');
      setTimeout(() => setSaveFeedback(null), 3500);
      return;
    }
    if (option.actionType === 'disable_dessert') {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          dessertPreference: 'non',
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback('Dessert automatique retiré pour respecter vos macros.');
      setTimeout(() => setSaveFeedback(null), 3500);
      return;
    }
    if (option.actionType === 'enable_snack') {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          snacksCount: 1,
          snackCount: 1,
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback('1 collation quotidienne activée.');
      setTimeout(() => setSaveFeedback(null), 3500);
    }
  };

  const applyFeasibilitySuggestion = (suggestion: PlanCorrectionSuggestion) => {
    if (!client) return;
    if (suggestion.actionType === 'add_food' && suggestion.foodId) {
      const merged = Array.from(new Set([...allowedFoods, suggestion.foodId]));
      syncAllowedFoods(merged, `Correction appliquée : ${suggestion.label}`);
      return;
    }
    if (suggestion.actionType === 'add_recommended_foods' && suggestion.foodIdsToAdd && suggestion.foodIdsToAdd.length > 0) {
      const merged = Array.from(new Set([...allowedFoods, ...suggestion.foodIdsToAdd]));
      syncAllowedFoods(merged, `Correction appliquée : ${suggestion.label}`);
      return;
    }
    if (suggestion.actionType === 'switch_pmm_midi_only' || suggestion.actionType === 'switch_pmm_soir_only') {
      const nextDist = suggestion.actionType === 'switch_pmm_midi_only' ? 'midi_only' : 'soir_only';
      updateUser(client.id, {
        settings: {
          ...client.settings,
          pmmDistribution: nextDist,
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback(`Correction appliquée : ${suggestion.label}`);
      setTimeout(() => setSaveFeedback(null), 3500);
      return;
    }
    if (suggestion.actionType === 'remove_pmm') {
      syncAllowedPmms([]);
      setSaveFeedback('Prep My Meal retiré pour permettre un équilibrage libre.');
      setTimeout(() => setSaveFeedback(null), 3500);
      return;
    }
    if (suggestion.actionType === 'disable_pmm_sides') {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          pmmSavorySides: 'non',
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback('Accompagnements salés Prep My Meal désactivés.');
      setTimeout(() => setSaveFeedback(null), 3500);
      return;
    }
    if (suggestion.actionType === 'disable_dessert') {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          dessertPreference: 'non',
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback('Dessert automatique retiré pour respecter vos macros.');
      setTimeout(() => setSaveFeedback(null), 3500);
      return;
    }
    if (suggestion.actionType === 'enable_snack') {
      updateUser(client.id, {
        settings: {
          ...client.settings,
          snacksCount: 1,
          snackCount: 1,
          weightKg: client.settings?.weightKg || 70,
          proteinTarget: client.settings?.proteinTarget || 150,
          baseKcal: client.settings?.baseKcal || 2000,
          trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
        }
      });
      setSaveFeedback('1 collation quotidienne activée.');
      setTimeout(() => setSaveFeedback(null), 3500);
    }
  };

  // Brand alternatives for the customizing modal
  const modalAlternatives = useMemo(() => {
    if (!customizingFood) return { inPreferredShops: [], inOtherShops: [], allAlternatives: [] };
    const res = getBrandAlternatives(customizingFood, allValidFoods, selectedShops);
    
    // Filter by modal search and shop filter if applicable
    const filterList = (list: Food[]) => {
      return list.filter(item => {
        if (brandSearchModal) {
          const s = brandSearchModal.toLowerCase();
          const matchName = item.name.toLowerCase().includes(s);
          const matchBrand = (item.brand || '').toLowerCase().includes(s);
          if (!matchName && !matchBrand) return false;
        }
        if (modalShopFilter !== 'all') {
          if (!item.shop?.toLowerCase().includes(modalShopFilter.toLowerCase())) return false;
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
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-zinc-50 tracking-tight">Nutrition et générateur</h2>
            <p className="text-zinc-400 mt-1">
              Commencez avec les aliments génériques de référence, puis personnalisez avec vos marques et enseignes si vous le souhaitez.
            </p>
          </div>
          
          {/* Active preferences summary badge */}
          {client?.settings?.mealTextures && client.settings.mealTextures.length > 0 && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 flex items-start gap-3 max-w-xl">
              <div className="p-1.5 bg-amber-500/10 rounded-lg text-amber-400 shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-left">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold block mb-1">Vos styles validés</span>
                <div className="flex flex-wrap gap-1.5">
                  {client.settings.mealTextures.map(tex => (
                    <span key={tex} className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                      {tex}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* LIVE SYNCHRONIZED NATIF FOOD TARGETS BAR (READ-ONLY FROM GÉNÉRAL & PROFIL) */}
        <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 select-none">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20 shrink-0">
              <Crosshair className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                  Cibles de Général & Profil
                </span>
                <span className="text-[10px] font-bold text-zinc-500">
                  • {client?.settings?.mealsCount ?? client?.settings?.mealCount ?? 3} repas
                  {(client?.settings?.snacksCount ?? client?.settings?.snackCount ?? 0) > 0 && ` • ${client?.settings?.snacksCount ?? client?.settings?.snackCount} collation(s)`}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Données fixes synchronisées depuis Général & Profil • Le générateur optimise vos sélections selon ces objectifs.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2 cursor-default">
              <span className="text-[10px] font-bold uppercase text-zinc-500">Calories</span>
              <span className="text-sm font-black text-emerald-400">{client?.settings?.baseKcal || 0} kcal</span>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2 cursor-default">
              <span className="text-[10px] font-bold uppercase text-zinc-500">Prot.</span>
              <span className="text-sm font-black text-zinc-100">{client?.settings?.proteinTarget || 0} g</span>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2 cursor-default">
              <span className="text-[10px] font-bold uppercase text-zinc-500">Gluc.</span>
              <span className="text-sm font-black text-sky-400">{client?.settings?.carbsTarget || 0} g</span>
            </div>

            <div className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 flex items-center justify-between gap-2 cursor-default">
              <span className="text-[10px] font-bold uppercase text-zinc-500">Lip.</span>
              <span className="text-sm font-black text-amber-400">{client?.settings?.fatsTarget || 0} g</span>
            </div>
          </div>
        </div>

        {/* LIVE FEASIBILITY DIAGNOSTIC AGAINST GÉNÉRAL > PROFIL */}
        {liveFeasibility.isBalanced ? (
          <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs text-emerald-300 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Sélections équilibrées et cohérentes avec les objectifs de Général & Profil : le Plan du jour est validé.
              </span>
            </div>
            <div className="text-xs font-bold text-emerald-300 bg-zinc-950/80 border border-emerald-500/20 rounded-xl px-3 py-1.5 whitespace-nowrap">
              {liveFeasibility.actual.kcal} kcal • {liveFeasibility.actual.protein}g P • {liveFeasibility.actual.carbs}g G • {liveFeasibility.actual.fat}g L
            </div>
          </div>
        ) : (
          <div className="bg-amber-950/25 border border-amber-500/40 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0 mt-0.5">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-amber-200">
                    {activeBlocker ? activeBlocker.title : 'Ajustement requis pour équilibrer le plan'}
                  </h4>
                  <p className="text-xs text-zinc-300 mt-0.5">
                    {activeBlocker
                      ? activeBlocker.explanation
                      : liveFeasibility.reasons[0] || 'Sélectionnez une correction pour atteindre vos objectifs.'}
                  </p>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Équilibre actuel :{' '}
                    <span className="font-bold text-zinc-200">
                      {liveFeasibility.actual.kcal} kcal ({liveFeasibility.deltas.kcal >= 0 ? '+' : ''}{liveFeasibility.deltas.kcal}) •{' '}
                      {liveFeasibility.actual.protein}g P ({liveFeasibility.deltas.protein >= 0 ? '+' : ''}{liveFeasibility.deltas.protein}g) •{' '}
                      {liveFeasibility.actual.carbs}g G ({liveFeasibility.deltas.carbs >= 0 ? '+' : ''}{liveFeasibility.deltas.carbs}g) •{' '}
                      {liveFeasibility.actual.fat}g L ({liveFeasibility.deltas.fat >= 0 ? '+' : ''}{liveFeasibility.deltas.fat}g)
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {activeBlocker && activeBlocker.options.length > 0 && (
              <div className="bg-zinc-950/75 border border-amber-500/20 rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {activeBlocker.options.map(opt => {
                    const isSelected = selectedBlockerOptionId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedBlockerOptionId(opt.id)}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all flex items-center gap-2 ${
                          isSelected
                            ? 'bg-emerald-600/20 border-emerald-500 text-emerald-200 shadow-sm'
                            : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-zinc-500'
                        }`}
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected ? 'border-emerald-400 bg-emerald-500' : 'border-zinc-500'
                          }`}
                        >
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-zinc-950" />}
                        </span>
                        <span>{opt.label}</span>
                        {opt.meta && (
                          <span className="text-[10px] text-zinc-400 font-normal">({opt.meta})</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    disabled={!selectedBlockerOptionId}
                    onClick={() => {
                      const chosen = activeBlocker.options.find(o => o.id === selectedBlockerOptionId) || activeBlocker.options[0];
                      if (chosen) applyBlockerOption(chosen);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Valider l'ajustement
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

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
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB: BASE ALIMENTS */}
          {tab === 'foods' && (
            <>
              {/* SÉLECTEUR DE CATALOGUE : BASE GÉNÉRIQUE VS PAR MARQUES & ENSEIGNES */}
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
                        ? 'Base générique de référence : une seule entrée par aliment (table Ciqual Anses), sans multiplication par marques.' 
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
                  {/* ÉTAPE 1 : SÉLECTION RAPIDE (PACKS THÉMATIQUES PERSONNALISÉS) */}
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

                    {/* PACKS CARDS - ALIGNEMENT CORRIGÉ AVEC ACTIONS AU BAS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                      {personalizedPacks.map(pack => {
                        const { allMatched, allowed, excluded } = resolvePersonalizedPackFoods(pack, genericFoodsList, client?.settings);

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
                              {/* Badge row first to prevent squishing title */}
                              {pack.badge && (
                                <div className="mb-2">
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                    <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                                    {pack.badge}
                                  </span>
                                </div>
                              )}

                              {/* Title & Icon */}
                              <div className="flex items-start gap-2.5 mb-2 min-w-0">
                                <div className="shrink-0 mt-0.5">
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
                                  const restriction = checkFoodRestriction(item, client?.settings);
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

                  {/* ÉTAPE 2 : POUR ALLER PLUS LOIN — EXPLORER LES FAMILLES D'ALIMENTS (ACCORDÉON) */}
                  <section className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden transition-all">
                    {/* Collapsible Accordion Header */}
                    <button
                      onClick={() => setIsExplorerOpen(prev => !prev)}
                      className="w-full p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-zinc-800/40 transition-colors"
                    >
                      <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                        <div className="p-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400 shrink-0">
                          <Package className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-zinc-100 flex flex-wrap items-center gap-2">
                            <span>Pour aller plus loin — Explorer les familles d’aliments</span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 shrink-0">
                              {filteredFoods.length} aliments
                            </span>
                          </h3>
                          <p className="text-xs text-zinc-400 mt-0.5 break-words">
                            Recherchez parmi l'ensemble des aliments génériques sans marque par famille et critères nutritionnels.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                        <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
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

                        {/* Search and preference booster */}
                        <div className="flex flex-col sm:flex-row gap-3">
                          <div className="flex-1 relative">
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

                          <button
                            onClick={() => setOnlyRecommended(prev => !prev)}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 shrink-0 ${
                              onlyRecommended
                                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 ring-1 ring-amber-500/20'
                                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-amber-500/30 hover:text-amber-400'
                            }`}
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                            {onlyRecommended ? 'Recommandés actifs' : 'Filtrer par préférences'}
                          </button>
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
                              onClick={handleSelectAllVisibleFoods}
                              disabled={filteredFoods.length === 0 || visibleSelectedCount === filteredFoods.length}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Tout sélectionner ({filteredFoods.length})
                            </button>

                            <button
                              onClick={handleDeselectAllVisibleFoods}
                              disabled={filteredFoods.length === 0 || visibleSelectedCount === 0}
                              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-300 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
                            >
                              <X className="w-3.5 h-3.5" />
                              Tout désélectionner
                            </button>
                          </div>
                        </div>

              {/* LISTE DES ALIMENTS DU CATALOGUE */}
              <div>
                {filteredFoods.length === 0 ? (
                  <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800 border-dashed">
                    <Info className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
                    <p className="text-zinc-300 font-medium">Aucun produit ne correspond à vos filtres.</p>
                    <button 
                      onClick={clearAllFilters}
                      className="mt-3 text-xs text-emerald-400 hover:underline"
                    >
                      Réinitialiser tous les filtres
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {filteredFoods.slice(0, 80).map(f => {
                      const isGeneric = f.foodType === 'generic';
                      const matchedFood = findSelectedFoodMatch(f, allowedFoods, validFoodsMap);
                      const isSelected = Boolean(matchedFood);
                      const customizedBrandFood = isGeneric && matchedFood && matchedFood.foodType !== 'generic'
                        ? matchedFood
                        : null;
                      const variantGenericFood = isGeneric && matchedFood && matchedFood.foodType === 'generic' && matchedFood.id !== f.id
                        ? matchedFood
                        : null;

                      const restriction = checkFoodRestriction(f, client?.settings);
                      const isRestricted = !restriction.compliant;
                      const prefMatch = getFoodPreferenceMatch(f, client?.settings);

                      return (
                        <div 
                          key={f.id} 
                          className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                            isRestricted 
                              ? 'bg-red-950/10 border-red-900/30 opacity-75' 
                              : isSelected
                                ? 'bg-emerald-500/5 border-emerald-500/40 shadow-[inset_0_0_0_1px_rgba(16,185,129,0.2)]' 
                                : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-start mb-1.5 gap-2">
                              <div className="flex items-start gap-2 min-w-0 flex-1">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  disabled={isRestricted && !isSelected}
                                  onChange={() => togglePackFood(f)}
                                  className="mt-0.5 w-4 h-4 rounded border-zinc-700 bg-zinc-900 text-emerald-500 accent-emerald-500 focus:ring-0 disabled:opacity-40 shrink-0 cursor-pointer"
                                />
                                <h4 className={`font-bold text-sm line-clamp-2 ${isSelected ? 'text-emerald-300' : 'text-zinc-100'}`}>
                                  {f.name}
                                </h4>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {isGeneric ? (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                    Générique
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-900/40 text-blue-300 border border-blue-800/40">
                                    {f.brand || 'Commerce'}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="text-xs text-zinc-400 mb-2 flex flex-wrap gap-x-2 gap-y-1">
                              {f.ciqualCode && <span className="text-emerald-400 font-medium">Ciqual {f.ciqualCode}</span>}
                              {f.preparationState && <span className="text-zinc-400 capitalize">• {f.preparationState}</span>}
                              {f.shop && f.shop !== 'Général' && <span className="text-blue-400">• {f.shop}</span>}
                              <span className="text-zinc-500">• {f.family}</span>
                            </div>

                            {/* Preference and Restriction Badges */}
                            <div className="flex flex-wrap gap-1.5 mb-2">
                              {prefMatch.isRecommended && (
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                                  <Sparkles className="w-3 h-3" />
                                  {prefMatch.tags[0] || 'Recommandé selon vos goûts'}
                                </span>
                              )}

                              {isRestricted && (
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1">
                                  <AlertTriangle className="w-3 h-3" />
                                  Incompatible ({restriction.reason})
                                </span>
                              )}

                              {customizedBrandFood && (
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/20">
                                  Personnalisé avec : {customizedBrandFood.name}
                                </span>
                              )}

                              {variantGenericFood && (
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                                  Variante : {variantGenericFood.name}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between mt-2 pt-3 border-t border-zinc-800/60">
                            <div className="flex gap-3 text-xs">
                              <div className="flex flex-col">
                                <span className="text-zinc-100 font-bold">{Number(f.kcal).toFixed(0)}</span>
                                <span className="text-zinc-500 text-[9px] uppercase tracking-wider">Kcal</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-blue-400 font-bold">{Number(f.protein).toFixed(1).replace(/\.0$/, '')}g</span>
                                <span className="text-zinc-500 text-[9px] uppercase tracking-wider">Prot</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-yellow-400 font-bold">{Number(f.carbs).toFixed(1).replace(/\.0$/, '')}g</span>
                                <span className="text-zinc-500 text-[9px] uppercase tracking-wider">Gluc</span>
                              </div>
                              <div className="flex flex-col">
                                <span className="text-red-400 font-bold">{Number(f.fat).toFixed(1).replace(/\.0$/, '')}g</span>
                                <span className="text-zinc-500 text-[9px] uppercase tracking-wider">Lip</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1.5">
                              {/* Action to choose brand alternative for a generic food */}
                              {isGeneric && (
                                <button
                                  type="button"
                                  onClick={() => setCustomizingFood(f)}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors flex items-center gap-1"
                                  title="Choisir une marque ou enseigne pour ce générique"
                                >
                                  <Store className="w-3.5 h-3.5 text-amber-400" />
                                  <span className="hidden sm:inline">Marque</span>
                                </button>
                              )}

                              {/* If brand food, action to revert to generic */}
                              {!isGeneric && (
                                <button
                                  type="button"
                                  onClick={() => handleRevertToGeneric(f)}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors flex items-center gap-1"
                                  title="Revenir à l'équivalent générique sans marque"
                                >
                                  <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="hidden sm:inline">Générique</span>
                                </button>
                              )}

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
                  {/* QUESTION ENSEIGNES BIEN VISIBLE */}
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
                              if (client) {
                                updateUser(client.id, {
                                  settings: { ...client.settings, shops: updatedShops }
                                });
                              }
                            }}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                              isSelected 
                                ? 'bg-zinc-100 text-zinc-900 font-bold shadow-sm' 
                                : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                            }`}
                          >
                            {shop}
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {/* RECHERCHE ET CHOIX FAMILLES POUR MARQUES */}
                  <section className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                          type="text"
                          placeholder="Rechercher une marque, un produit précis ou une enseigne..."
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
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-blue-400" /> Familles de produits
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
                  </section>

                  {/* BULLES ACTIVES */}
                  {renderBubbles()}

                  {/* BARRE D'ACTIONS COLLECTIVES POUR PRODUITS DE MARQUES */}
                  <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-zinc-300">
                        {filteredFoods.length} produit{filteredFoods.length > 1 ? 's' : ''} de marque proposé{filteredFoods.length > 1 ? 's' : ''}
                      </span>
                      <span className="text-xs text-zinc-500">•</span>
                      <span className={`text-xs font-semibold ${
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
                        onClick={handleSelectAllVisibleFoods}
                        disabled={filteredFoods.length === 0 || visibleSelectedCount === filteredFoods.length}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Tout sélectionner ({filteredFoods.length})
                      </button>

                      <button
                        onClick={handleDeselectAllVisibleFoods}
                        disabled={filteredFoods.length === 0 || visibleSelectedCount === 0}
                        className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-zinc-300 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
                      >
                        <X className="w-3.5 h-3.5" />
                        Tout désélectionner
                      </button>
                    </div>
                  </div>

                  {/* LISTE DES PRODUITS DE MARQUES */}
                  <div>
                    {filteredFoods.length === 0 ? (
                      <div className="text-center py-12 bg-zinc-900/50 rounded-2xl border border-zinc-800 border-dashed">
                        <Info className="w-8 h-8 text-zinc-500 mx-auto mb-3" />
                        <p className="text-zinc-300 font-medium text-sm">Aucun produit ne correspond aux enseignes et filtres sélectionnés.</p>
                        <button 
                          onClick={clearAllFilters}
                          className="mt-3 text-xs text-blue-400 hover:underline"
                        >
                          Réinitialiser les filtres
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {filteredFoods.slice(0, 80).map(f => {
                          const isSelected = allowedFoods.includes(f.id);
                          return (
                            <div 
                              key={f.id} 
                              className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                                isSelected 
                                  ? 'bg-blue-950/20 border-blue-500/40 shadow-sm' 
                                  : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                              }`}
                            >
                              <div>
                                <div className="flex justify-between items-start mb-2 gap-2">
                                  <div className="min-w-0 flex-1">
                                    <h4 className="font-bold text-zinc-100 text-sm truncate">{f.name}</h4>
                                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                                      {f.brand && (
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                                          {f.brand}
                                        </span>
                                      )}
                                      {f.shop && f.shop !== 'Général' && (
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                          {f.shop}
                                        </span>
                                      )}
                                      <span className="text-[11px] text-zinc-400 truncate">• {f.family}</span>
                                    </div>
                                  </div>

                                  <button 
                                    onClick={() => toggleSelection(f.id, 'food')}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 ${
                                      isSelected 
                                        ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-500' 
                                        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                                    }`}
                                  >
                                    {isSelected ? <><Check className="w-3.5 h-3.5"/> Sélectionné</> : <><Plus className="w-3.5 h-3.5"/> Sélectionner</>}
                                  </button>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between mt-2 pt-2.5 border-t border-zinc-800/80">
                                <div className="flex gap-3 text-xs">
                                  <div>
                                    <span className="text-zinc-100 font-bold block">{Math.round(f.kcal)}</span>
                                    <span className="text-zinc-500 text-[9px] uppercase">kcal/{f.unit || '100g'}</span>
                                  </div>
                                  <div>
                                    <span className="text-blue-400 font-bold block">{Number(f.protein).toFixed(1).replace(/\.0$/, '')}g</span>
                                    <span className="text-zinc-500 text-[9px] uppercase">Prot</span>
                                  </div>
                                  <div>
                                    <span className="text-yellow-400 font-bold block">{Number(f.carbs).toFixed(1).replace(/\.0$/, '')}g</span>
                                    <span className="text-zinc-500 text-[9px] uppercase">Gluc</span>
                                  </div>
                                  <div>
                                    <span className="text-red-400 font-bold block">{Number(f.fat).toFixed(1).replace(/\.0$/, '')}g</span>
                                    <span className="text-zinc-500 text-[9px] uppercase">Lip</span>
                                  </div>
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
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB: PREP MY MEAL */}
          {tab === 'pmm' && (
            <div className="space-y-6">
              {/* Distribution selector for Prep My Meal XL */}
              <div className="p-4 rounded-2xl bg-zinc-950/80 border border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                      Format barquette XL (1 000g • 2 portions)
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-zinc-100 mt-1">
                    Répartition de la barquette Prep My Meal XL
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Définissez si vous souhaitez répartir la barquette sur le midi et le soir ou sur un seul repas.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={client?.settings?.pmmDistribution || 'midi_soir'}
                    onChange={(e) => {
                      if (client) {
                        updateUser(client.id, {
                          settings: {
                            ...client.settings,
                            pmmDistribution: e.target.value as any,
                            weightKg: client.settings?.weightKg || 70,
                            proteinTarget: client.settings?.proteinTarget || 150,
                            baseKcal: client.settings?.baseKcal || 2000,
                            trainingDaysPerWeek: client.settings?.trainingDaysPerWeek || 3
                          }
                        });
                        setSaveFeedback(`Répartition Prep My Meal enregistrée : ${
                          e.target.value === 'midi_soir' ? 'Midi & Soir (1 000g)' : e.target.value === 'midi_only' ? 'Midi uniquement' : 'Soir uniquement'
                        }`);
                        setTimeout(() => setSaveFeedback(null), 3000);
                      }
                    }}
                    className="bg-zinc-900 border border-zinc-700/80 rounded-xl px-3 py-2 text-zinc-100 text-xs font-bold focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  >
                    <option value="midi_soir">Midi et Soir (Recommandé • 2x 500g)</option>
                    <option value="midi_only">Midi uniquement (500g)</option>
                    <option value="soir_only">Soir uniquement (500g)</option>
                  </select>
                </div>
              </div>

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

        {/* SIDEBAR: MES SÉLECTIONS (AVEC INDICATEUR GÉNÉRIQUE VS MARQUE ET ACTION DE REMPLACEMENT) */}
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
                    confirmClearFoods ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={handleClearAllSelectedFoods}
                          className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold rounded-lg transition-colors"
                        >
                          Vider ({allowedFoods.length})
                        </button>
                        <button
                          onClick={() => setConfirmClearFoods(false)}
                          className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-bold rounded-lg transition-colors"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmClearFoods(true)}
                        className="text-xs text-zinc-500 hover:text-red-400 transition-colors p-1"
                        title="Vider toutes les sélections d'aliments"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )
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
                          const isGeneric = food.foodType === 'generic';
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
                  <span className="text-[11px] text-emerald-400 ml-2">(Ciqual {customizingFood.ciqualCode})</span>
                )}
              </div>
              <div className="text-right text-xs">
                <span className="text-zinc-100 font-bold">{Math.round(Number(customizingFood.kcal) || 0)} kcal</span>
                <span className="text-zinc-500 block">{Number(customizingFood.protein).toFixed(1).replace(/\.0$/, '')}g P • {Number(customizingFood.carbs).toFixed(1).replace(/\.0$/, '')}g G • {Number(customizingFood.fat).toFixed(1).replace(/\.0$/, '')}g L</span>
              </div>
            </div>

            {/* Modal search and shop filter */}
            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Rechercher par marque ou nom de produit..."
                  value={brandSearchModal}
                  onChange={(e) => setBrandSearchModal(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Shop selector in modal */}
              <select
                value={modalShopFilter}
                onChange={(e) => setModalShopFilter(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
              >
                <option value="all">Toutes les enseignes</option>
                {selectedShops.filter(s => s !== 'Toutes les enseignes' && s !== 'Général').map(shop => (
                  <option key={shop} value={shop}>Mes enseignes : {shop}</option>
                ))}
                {SHOP_LIST.filter(s => s !== 'Toutes les enseignes' && s !== 'Général' && !selectedShops.includes(s)).map(shop => (
                  <option key={shop} value={shop}>{shop}</option>
                ))}
              </select>
            </div>

            {/* Modal Products List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 custom-scrollbar pr-1 min-h-0">
              {modalAlternatives.allAlternatives.length === 0 ? (
                <div className="p-8 text-center bg-zinc-950 rounded-2xl border border-zinc-800">
                  <Info className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-zinc-300">
                    Aucun produit commercial répertorié dans cette enseigne.
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">
                    La référence générique sans marque ({customizingFood.name}) reste active et parfaitement adaptée pour vos calculs nutritionnels.
                  </p>
                </div>
              ) : (
                <>
                  {/* Preferred shops items if present */}
                  {modalAlternatives.inPreferredShops.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-2 px-1">
                        Disponibles dans vos enseignes favorites ({modalAlternatives.inPreferredShops.length}) :
                      </span>
                      <div className="space-y-2">
                        {modalAlternatives.inPreferredShops.map(item => (
                          <div 
                            key={item.id}
                            className="p-3 bg-zinc-950 border border-emerald-900/40 rounded-xl flex items-center justify-between gap-3 hover:border-emerald-500/40 transition-colors"
                          >
                            <div className="truncate pr-2">
                              <span className="text-sm font-bold text-zinc-100 block truncate">{item.name}</span>
                              <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5">
                                {item.brand && <span className="text-blue-400 font-semibold">{item.brand}</span>}
                                {item.shop && <span className="text-emerald-400">• {item.shop}</span>}
                                <span className="text-zinc-500">• {Math.round(Number(item.kcal) || 0)} kcal ({Number(item.protein).toFixed(1).replace(/\.0$/, '')}g P)</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleReplaceWithBrand(customizingFood, item)}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors shrink-0 shadow-sm"
                            >
                              Choisir ce produit
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Other shops items */}
                  {modalAlternatives.inOtherShops.length > 0 && (
                    <div className="pt-2">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-2 px-1">
                        Autres marques et enseignes ({modalAlternatives.inOtherShops.length}) :
                      </span>
                      <div className="space-y-2">
                        {modalAlternatives.inOtherShops.map(item => (
                          <div 
                            key={item.id}
                            className="p-3 bg-zinc-950 border border-zinc-800/80 rounded-xl flex items-center justify-between gap-3 hover:border-zinc-700 transition-colors"
                          >
                            <div className="truncate pr-2">
                              <span className="text-sm font-bold text-zinc-200 block truncate">{item.name}</span>
                              <div className="flex items-center gap-2 text-xs text-zinc-400 mt-0.5">
                                {item.brand && <span className="text-blue-400 font-semibold">{item.brand}</span>}
                                {item.shop && <span className="text-zinc-400">• {item.shop}</span>}
                                <span className="text-zinc-500">• {Math.round(Number(item.kcal) || 0)} kcal ({Number(item.protein).toFixed(1).replace(/\.0$/, '')}g P)</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleReplaceWithBrand(customizingFood, item)}
                              className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-lg text-xs font-bold transition-colors shrink-0"
                            >
                              Choisir ce produit
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="pt-3 border-t border-zinc-800 flex justify-between items-center shrink-0">
              <button
                type="button"
                onClick={() => setCustomizingFood(null)}
                className="px-4 py-2 text-xs text-zinc-400 hover:text-zinc-200 font-semibold"
              >
                Conserver la référence générique
              </button>

              <button
                type="button"
                onClick={() => setCustomizingFood(null)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold transition-colors"
              >
                Fermer
              </button>
            </div>

          </div>
        </div>
      )}
      
    </div>
  );
};
