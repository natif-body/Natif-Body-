import { Food, UserSettings } from '../types';

export interface FoodRestrictionCheck {
  compliant: boolean;
  reason?: string;
}

export interface FoodPreferenceMatch {
  score: number;
  isRecommended: boolean;
  tags: string[];
  explanation?: string;
}

/**
 * Checks if a food strictly violates the member's restrictions, allergies or intolerances.
 * Restrictions are strict EXCLUSIONS (unlike preferences which are positive recommendations).
 */
export function checkFoodRestriction(food: Food, settings?: UserSettings): FoodRestrictionCheck {
  if (!settings) return { compliant: true };

  const exclusions = [
    ...(settings.dietaryExclusions || []),
    ...(settings.intolerances || [])
  ];

  if (settings.dietaryRestriction) {
    exclusions.push(settings.dietaryRestriction);
  }

  if (exclusions.length === 0) return { compliant: true };

  const family = food.family || '';
  const name = (food.name || '').toLowerCase();
  const searchName = (food.searchName || '').toLowerCase();
  const text = `${name} ${searchName}`;

  const hasExcl = (key: string) => exclusions.some(e => e.toLowerCase() === key.toLowerCase() || e.toLowerCase().includes(key.toLowerCase()));

  const isNutButter =
    family === 'Oléagineux' ||
    text.includes('cacahuète') ||
    text.includes('cacahuete') ||
    text.includes('arachide') ||
    text.includes('peanut');

  // 1. Sans viande / Végétarien
  if (hasExcl('sans_viande') || hasExcl('végétarien') || hasExcl('vegetarian')) {
    if (
      family === 'Viandes blanches' || 
      family === 'Viandes rouges' || 
      family === 'Charcuteries' ||
      text.includes('poulet') || text.includes('dinde') || text.includes('boeuf') || text.includes('bœuf') ||
      text.includes('steak') || text.includes('porc') || text.includes('jambon') ||
      text.includes('veau') || text.includes('canard')
    ) {
      return { compliant: false, reason: 'Contient de la viande' };
    }
    if (hasExcl('végétarien') || hasExcl('vegetarian')) {
      if (
        family === 'Poissons' ||
        family === 'Poissons maigres' ||
        family === 'Poissons gras' ||
        family === 'Fruits de mer' ||
        text.includes('saumon') || text.includes('thon') || text.includes('cabillaud') ||
        text.includes('colin') || text.includes('crevette') || text.includes('sardine')
      ) {
        return { compliant: false, reason: 'Incompatible végétarien (poisson / fruits de mer)' };
      }
    }
  }

  // 2. Sans poisson
  if (hasExcl('sans_poisson')) {
    if (
      family === 'Poissons' || 
      family === 'Poissons maigres' || 
      family === 'Poissons gras' || 
      family === 'Fruits de mer' ||
      text.includes('saumon') || text.includes('thon') || text.includes('cabillaud') || 
      text.includes('colin') || text.includes('crevette') || text.includes('sardine')
    ) {
      return { compliant: false, reason: 'Contient du poisson ou fruits de mer' };
    }
  }

  // 3. Pescétarien (no meat, but fish allowed)
  if (hasExcl('pescatarian') || hasExcl('pescetarien') || hasExcl('pescétarien')) {
    if (
      family === 'Viandes blanches' || 
      family === 'Viandes rouges' || 
      family === 'Charcuteries' ||
      text.includes('poulet') || text.includes('dinde') || text.includes('boeuf') || text.includes('bœuf') ||
      text.includes('steak') || text.includes('porc') || text.includes('jambon')
    ) {
      return { compliant: false, reason: 'Incompatible pescétarien (viande)' };
    }
  }

  // 4. Vegan / Végétalien
  if (hasExcl('vegan') || hasExcl('végétalien')) {
    const isPlantBased =
      isNutButter ||
      text.includes('amande') ||
      text.includes('soja') ||
      text.includes('coco') ||
      text.includes('avoine') ||
      text.includes('végétal');
    if (!isPlantBased) {
      if (
        family === 'Viandes blanches' || 
        family === 'Viandes rouges' || 
        family === 'Charcuteries' ||
        family === 'Poissons' || 
        family === 'Poissons maigres' || 
        family === 'Poissons gras' || 
        family === 'Fruits de mer' || 
        family === 'Œufs' || 
        family === 'Produits laitiers' || 
        family === 'Fromages' || 
        family === 'Skyrs et fromages blancs' ||
        text.includes('poulet') || text.includes('dinde') || text.includes('jambon') || text.includes('boeuf') || text.includes('bœuf') ||
        text.includes('thon') || text.includes('saumon') || text.includes('cabillaud') || text.includes('crevette') ||
        text.includes('oeuf') || text.includes('œuf') || text.includes('lait') || 
        text.includes('fromage') || text.includes('skyr') || text.includes('yaourt') || text.includes('whey') ||
        text.includes('mozzarella') || text.includes('emmental') ||
        text.includes('beurre') || text.includes('miel')
      ) {
        return { compliant: false, reason: 'Incompatible avec le régime végétalien' };
      }
    }
  }

  // 5. Sans porc / Halal
  if (hasExcl('sans_porc') || hasExcl('halal')) {
    if (
      text.includes('porc') || 
      text.includes('jambon blanc') || 
      text.includes('jambon cuit') ||
      text.includes('bacon') || 
      text.includes('lardon') || 
      text.includes('saucisse') || 
      text.includes('chorizo')
    ) {
      if (!text.includes('dinde') && !text.includes('poulet') && !text.includes('bœuf') && !text.includes('boeuf') && !text.includes('veau')) {
        return { compliant: false, reason: 'Contient du porc' };
      }
    }
  }

  // 6. Sans lactose
  if (hasExcl('sans_lactose') || hasExcl('lactose')) {
    const isPlantAlternative =
      isNutButter ||
      text.includes('végétal') ||
      text.includes('amande') ||
      text.includes('soja') ||
      text.includes('avoine') ||
      text.includes('coco') ||
      text.includes('sans lactose');
    if (!isPlantAlternative) {
      if (
        family === 'Produits laitiers' || 
        family === 'Fromages' || 
        family === 'Skyrs et fromages blancs' ||
        text.includes('lait') || 
        text.includes('fromage') || 
        text.includes('skyr') || 
        text.includes('yaourt') || 
        text.includes('petit-suisse') || 
        text.includes('mozzarella') || 
        text.includes('emmental') || 
        text.includes('beurre') || 
        text.includes('crème fraîche')
      ) {
        return { compliant: false, reason: 'Contient du lactose' };
      }
    }
  }

  // 7. Sans gluten
  if (hasExcl('sans_gluten') || hasExcl('gluten')) {
    const isGlutenFreeAlt =
      text.includes('sans gluten') ||
      text.includes('galettes de riz') ||
      text.includes('riz') ||
      text.includes('sarrasin') ||
      text.includes('quinoa') ||
      text.includes('patate') ||
      text.includes('pomme de terre');
    if (!isGlutenFreeAlt) {
      if (
        family === 'Pains' ||
        family === 'Wraps' ||
        family === 'Pâtes' ||
        text.includes('pain ') ||
        text.includes('baguette') || 
        text.includes('pâtes') ||
        text.includes('pates') ||
        text.includes('wrap') ||
        text.includes('tortilla') ||
        text.includes('farine de blé') || 
        text.includes('biscotte') || 
        text.includes('seigle') || 
        text.includes('blé') || 
        text.includes('couscous') || 
        text.includes('semoule')
      ) {
        return { compliant: false, reason: 'Contient du gluten' };
      }
    }
  }

  // 8. Sans œufs
  if (hasExcl('sans_oeufs') || hasExcl('sans_œufs') || hasExcl('oeufs') || hasExcl('œufs')) {
    if (family === 'Œufs' || text.includes('oeuf') || text.includes('œuf')) {
      return { compliant: false, reason: "Contient de l'œuf" };
    }
  }

  return { compliant: true };
}

/**
 * Calculates a preference alignment score and tags for a food based on member preferences.
 * For example: wraps, sandwiches, composite salads, smoothies, mealPrep preferences.
 */
export function getFoodPreferenceMatch(food: Food, settings?: UserSettings): FoodPreferenceMatch {
  if (!settings) {
    return { score: 0, isRecommended: false, tags: [] };
  }

  let score = 0;
  const tags: string[] = [];
  const text = `${food.name.toLowerCase()} ${(food.family || '').toLowerCase()}`;

  const textures = settings.mealTextures || [];

  // 1. Salades composées
  if (textures.includes('Salades composées')) {
    if (
      text.includes('mâche') || text.includes('roquette') || text.includes('salade') || 
      text.includes('tomate') || text.includes('concombre') || text.includes('maïs') ||
      text.includes('thon') || text.includes('poulet') || text.includes('oeuf') || 
      text.includes('feta') || text.includes('mozzarella') || text.includes('huile d\'olive') ||
      text.includes('avocat')
    ) {
      score += 4;
      tags.push('Salades composées');
    }
  }

  // 2. Sandwichs et wraps
  if (textures.includes('Sandwichs et wraps')) {
    if (
      text.includes('wrap') || text.includes('tortilla') || text.includes('pain') || 
      text.includes('seigle') || text.includes('dinde') || text.includes('thon') || 
      text.includes('avocat') || text.includes('fromage') || text.includes('salade') ||
      text.includes('jambon')
    ) {
      score += 4;
      tags.push('Wraps & Sandwichs');
    }
  }

  // 3. Smoothies
  if (textures.includes('Smoothies')) {
    if (
      text.includes('amande') || text.includes('bjorg') || text.includes('banane') || 
      text.includes('fruits rouges') || text.includes('skyr') || text.includes('avoine') || 
      text.includes('chia') || text.includes('beurre de cacahuète') || text.includes('boisson végétale')
    ) {
      score += 4;
      tags.push('Smoothies & Shakers');
    }
  }

  // 4. Viandes / Poisson avec riz ou pommes de terre
  if (textures.includes('Viandes / Poisson avec riz ou pommes de terre')) {
    if (
      text.includes('poulet') || text.includes('dinde') || text.includes('saumon') ||
      text.includes('cabillaud') || text.includes('riz') || text.includes('pomme de terre') ||
      text.includes('patate douce') || text.includes('brocoli') || text.includes('haricot') ||
      text.includes("huile d'olive")
    ) {
      score += 4;
      tags.push('Viandes / Poissons & Féculents');
    }
  }

  // 5. Plats chauds / Plats en sauce
  if (textures.includes('Plats en sauce') || textures.includes('Repas chauds')) {
    if (
      text.includes('riz') || text.includes('pâtes') || text.includes('pomme de terre') || 
      text.includes('boeuf') || text.includes('steak') || text.includes('poulet') || text.includes('saumon') || 
      text.includes('sauce') || text.includes('tomate') || text.includes('moutarde') || text.includes('courgette')
    ) {
      score += 3;
      tags.push(textures.includes('Plats en sauce') ? 'Plats en sauce' : 'Plats chauds');
    }
  }

  // 6. Gratins
  if (textures.includes('Gratins')) {
    if (
      text.includes('pomme de terre') || text.includes('patate douce') || text.includes('courgette') ||
      text.includes('brocoli') || text.includes('emmental') || text.includes('mozzarella') ||
      text.includes('sauce tomate') || text.includes('coulis')
    ) {
      score += 3;
      tags.push('Gratins');
    }
  }

  // 7. Repas froids
  if (textures.includes('Repas froids')) {
    if (
      text.includes('thon') || text.includes('crevette') || text.includes('œuf') || text.includes('oeuf') ||
      text.includes('mâche') || text.includes('concombre') || text.includes('tomate') ||
      text.includes('avocat') || text.includes('wrap')
    ) {
      score += 3;
      tags.push('Repas froids');
    }
  }

  // 8. Petit-déjeuner sucré
  if (textures.includes('Petit-déjeuner sucré') || settings.breakfastPreference === 'sucré') {
    if (
      text.includes('avoine') || text.includes('banane') || text.includes('fruits rouges') || 
      text.includes('skyr') || text.includes('fromage blanc') || text.includes('amande') || text.includes('miel')
    ) {
      score += 3;
      tags.push('Petit-déjeuner sucré');
    }
  }

  // 9. Petit-déjeuner salé
  if (textures.includes('Petit-déjeuner salé') || settings.breakfastPreference === 'salé') {
    if (
      text.includes('oeuf') || text.includes('œuf') || text.includes('pain complet') || text.includes('pain de seigle') || 
      text.includes('avocat') || text.includes('dinde')
    ) {
      score += 3;
      tags.push('Petit-déj salé');
    }
  }

  // 10. Desserts activés
  if (settings.dessertPreference === 'oui') {
    const dTypes = settings.dessertTypes || [];
    const matchesDessert =
      (dTypes.includes('fruits_frais') && (text.includes('pomme') && !text.includes('pomme de terre') || text.includes('banane') || text.includes('fruits rouges'))) ||
      (dTypes.includes('skyr_laitage') && (text.includes('skyr') || text.includes('fromage blanc') || text.includes('yaourt'))) ||
      (dTypes.includes('compote') && text.includes('compote')) ||
      (dTypes.includes('chocolat_noir') && text.includes('chocolat noir'));
    if (matchesDessert) {
      score += 3;
      tags.push('Dessert préféré');
    }
  }

  // 7. Favorite foods explicitly marked
  if (settings.favoriteFoods?.includes(food.id)) {
    score += 10;
    tags.push('Favori adhérent');
  }

  // 8. Disliked foods
  if (settings.dislikedFoods?.includes(food.id)) {
    score -= 10;
  }

  const uniqueTags = [...new Set(tags)];
  const isRecommended = score >= 3;
  const explanation = isRecommended 
    ? `Recommandé selon vos préférences : ${uniqueTags.join(', ')}`
    : undefined;

  return {
    score,
    isRecommended,
    tags: uniqueTags,
    explanation
  };
}

/**
 * Quick Selection Packs curated according to member styles.
 */
export interface QuickPack {
  id: string;
  title: string;
  description: string;
  textureMatch: string;
  iconName: 'Salad' | 'Sandwich' | 'Sparkles' | 'Flame' | 'Coffee';
  targetFoodSearchTerms: string[];
}

export const QUICK_SELECTION_PACKS: QuickPack[] = [
  {
    id: 'pack_wraps',
    title: 'Composition Wraps & Sandwichs',
    description: 'Bases riches en protéines et féculents à index glycémique modéré pour composer des wraps ou sandwichs complets.',
    textureMatch: 'Sandwichs et wraps',
    iconName: 'Sandwich',
    targetFoodSearchTerms: [
      'wrap',
      'pain complet de seigle',
      'blanc de dinde',
      'thon au naturel',
      'avocat',
      'mâche',
      'tomates cerises',
      'fromage blanc',
      'skyr'
    ]
  },
  {
    id: 'pack_salades',
    title: 'Salades Composées Fraîches',
    description: 'Ingrédients colorés, riches en micronutriments et protéines maigres pour des salades rassasiantes et rapides.',
    textureMatch: 'Salades composées',
    iconName: 'Salad',
    targetFoodSearchTerms: [
      'mâche',
      'tomates cerises',
      'concombre',
      'oeuf',
      'thon au naturel',
      'blanc de poulet',
      'maïs',
      'huile d\'olive vierge'
    ]
  },
  {
    id: 'pack_smoothies',
    title: 'Smoothies & Shakers Énergétiques',
    description: 'Boissons végétales, antioxydants, fruits et oléagineux pour des collations onctueuses et digestes.',
    textureMatch: 'Smoothies',
    iconName: 'Sparkles',
    targetFoodSearchTerms: [
      'bjorg amande',
      'banane',
      'fruits rouges surgelés',
      'flocons d\'avoine',
      'skyr',
      'graines de chia',
      'beurre de cacahuète'
    ]
  },
  {
    id: 'pack_seche_essentiels',
    title: 'Classiques Sèche & Équilibre',
    description: 'La base incontournable du meal prep : féculents digestes, protéines pures et bonnes graisses.',
    textureMatch: 'Viandes / Poisson avec riz ou pommes de terre',
    iconName: 'Flame',
    targetFoodSearchTerms: [
      'riz basmati',
      'blanc de poulet',
      'pavé de saumon',
      'patate douce',
      'brocoli',
      'huile d\'olive vierge'
    ]
  },
  {
    id: 'pack_petit_dej',
    title: 'Petits-Déjeuners & Collations',
    description: 'Énergie longue durée avec des glucides complexes, protéines et lipides essentiels pour démarrer la journée.',
    textureMatch: 'Petit-déjeuner sucré',
    iconName: 'Coffee',
    targetFoodSearchTerms: [
      'flocons d\'avoine',
      'oeuf',
      'pain complet de seigle',
      'amande',
      'fruits rouges surgelés',
      'skyr'
    ]
  }
];

/**
 * Resolves foods from the catalog for a given pack, and checks restrictions.
 * Strictly uses GENERIC foods by default to avoid brand proliferation.
 */
export function resolvePackFoods(pack: QuickPack, allFoods: Food[], settings?: UserSettings) {
  const matchingFoods: Food[] = [];
  const addedIds = new Set<string>();

  // Filter for generic foods first
  const genericCandidates = allFoods.filter(f => f.foodType === 'generic' && f.family !== 'Compléments');
  const pool = genericCandidates.length > 0 ? genericCandidates : allFoods.filter(f => f.family !== 'Compléments');

  for (const term of pack.targetFoodSearchTerms) {
    const cleanTerm = term.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    
    // 1. First look for foods whose name matches the term
    let matched = pool.filter(f => {
      const fName = (f.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      return fName.includes(cleanTerm);
    });

    // 2. Fallback to searchName only if no name match was found
    if (matched.length === 0) {
      matched = pool.filter(f => {
        const fSearch = (f.searchName || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        return fSearch.includes(cleanTerm);
      });
    }

    // Pick only the best single generic food per term
    if (matched.length > 0) {
      // Sort priority:
      // a) Clean Ciqual generic reference food (id starts with 'gen_')
      // b) Food name begins with cleanTerm
      // c) Shorter concise name
      matched.sort((a, b) => {
        const aGen = a.id.startsWith('gen_') ? 1 : 0;
        const bGen = b.id.startsWith('gen_') ? 1 : 0;
        if (bGen !== aGen) return bGen - aGen;

        const aName = (a.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const bName = (b.name || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const aStarts = aName.startsWith(cleanTerm) ? 1 : 0;
        const bStarts = bName.startsWith(cleanTerm) ? 1 : 0;
        if (bStarts !== aStarts) return bStarts - aStarts;

        return aName.length - bName.length;
      });

      const rawBest = matched[0];
      const best: Food = {
        ...rawBest,
        kcal: Math.round(Number(rawBest.kcal) || 0),
        protein: Number((Number(rawBest.protein) || 0).toFixed(1)),
        carbs: Number((Number(rawBest.carbs) || 0).toFixed(1)),
        fat: Number((Number(rawBest.fat) || 0).toFixed(1))
      };

      if (!addedIds.has(best.id)) {
        addedIds.add(best.id);
        matchingFoods.push(best);
      }
    }
  }

  // Partition by restriction compliance
  const allowed: Food[] = [];
  const excluded: { food: Food; reason: string }[] = [];

  for (const food of matchingFoods) {
    const check = checkFoodRestriction(food, settings);
    if (check.compliant) {
      allowed.push(food);
    } else {
      excluded.push({ food, reason: check.reason || 'Restriction alimentaire' });
    }
  }

  return {
    allMatched: matchingFoods,
    allowed,
    excluded
  };
}

/**
 * Detects conflicts between currently selected foods and updated user restrictions.
 */
export function detectConflicts(
  allowedFoodIds: string[], 
  allFoods: Food[], 
  settings?: UserSettings
): { food: Food; reason: string }[] {
  if (!settings) return [];
  const conflicts: { food: Food; reason: string }[] = [];

  for (const id of allowedFoodIds) {
    const food = allFoods.find(f => f.id === id);
    if (food) {
      const check = checkFoodRestriction(food, settings);
      if (!check.compliant) {
        conflicts.push({ food, reason: check.reason || 'Restriction incompatible' });
      }
    }
  }

  return conflicts;
}
