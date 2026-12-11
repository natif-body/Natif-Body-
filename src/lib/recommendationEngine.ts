import { Food, PrepMyMeal, UserSettings, Supplement } from '../types';
import { checkFoodRestriction } from './preferenceMatcher';

export interface SupplementPack {
  id: string;
  title: string;
  description: string;
  badge?: string;
  priorityScore: number;
  iconName: 'ShieldCheck' | 'Dumbbell' | 'Moon' | 'Activity' | 'Zap' | 'Flame';
  targetSupplementIds: string[];
}

export interface RecommendedSupplementItem {
  supplement: Supplement;
  reason: string;
  categoryTag: string;
  priority: number;
}

export interface PersonalizedPack {
  id: string;
  title: string;
  description: string;
  badge?: string;
  isPreferred?: boolean;
  priorityScore: number;
  iconName: 'Salad' | 'Sandwich' | 'Sparkles' | 'Flame' | 'Coffee' | 'UtensilsCrossed';
  targetFoodIds: string[];
  targetFoodSearchTerms: string[];
}

export interface ComplementaryFoodItem {
  food: Food;
  canonicalKey: string;
  reason: string;
  tags: string[];
  pillar: 'protein' | 'carb' | 'veggie' | 'fat' | 'snack' | 'breakfast';
}

/**
 * Normalizes text for canonical matching.
 */
function normalize(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Maps any food (generic or branded) to a canonical food identity.
 * This ensures that variants like "Thon au naturel égoutté", "Thon albacore",
 * "Avocat mûr", "Avocat", "Fromage blanc 0%", "Fromage blanc", etc.
 * share the exact same canonical key, completely eliminating duplicates.
 */
const GENERIC_KEY_ALIASES: Record<string, string> = {
  skyr_nature: 'skyr',
  flocons_avoine: 'avoine',
  steak_hache_5: 'steak_hache',
  wrap_ble: 'wrap',
  cabillaud: 'poisson_blanc',
  amande_boisson: 'boisson_amande',
  soja_boisson: 'boisson_soja',
  graines_chia: 'chia',
  galette_riz: 'galette_riz',
  galettes_riz: 'galette_riz',
  pates_completes: 'pates',
  fromage_blanc_0: 'fromage_blanc',
  fromage_blanc_3: 'fromage_blanc',
};

export function normalizeCanonicalKey(key: string): string {
  return GENERIC_KEY_ALIASES[key] || key;
}

export function getFoodCanonicalIdentity(food: Food): { canonicalKey: string; rootName: string } {
  if (food.genericKey) {
    const unified = normalizeCanonicalKey(food.genericKey);
    return { canonicalKey: unified, rootName: unified.replace(/_/g, ' ') };
  }

  const text = normalize(`${food.name} ${food.searchName || ''}`);

  // 1. Dairy & Alternatives
  if (text.includes('skyr')) return { canonicalKey: 'skyr', rootName: 'skyr' };
  if (text.includes('fromage blanc') || text.includes('petit-suisse') || text.includes('petits-suisses')) {
    return { canonicalKey: 'fromage_blanc', rootName: 'fromage blanc' };
  }
  if (text.includes('yaourt') && text.includes('grec')) return { canonicalKey: 'yaourt_grec', rootName: 'yaourt grec' };
  if (text.includes('boisson amande') || text.includes('lait amande') || text.includes('lait d amande') || text.includes('bjorg')) {
    return { canonicalKey: 'boisson_amande', rootName: 'boisson végétale' };
  }
  if (text.includes('boisson soja') || text.includes('lait soja') || text.includes('lait de soja')) {
    return { canonicalKey: 'boisson_soja', rootName: 'boisson soja' };
  }

  // 2. Lean & Dense Proteins
  if (text.includes('dinde') && (text.includes('blanc') || text.includes('filet') || text.includes('tranche'))) {
    return { canonicalKey: 'blanc_dinde', rootName: 'blanc de dinde' };
  }
  if (text.includes('poulet') && (text.includes('blanc') || text.includes('filet') || text.includes('escalope'))) {
    return { canonicalKey: 'blanc_poulet', rootName: 'blanc de poulet' };
  }
  if (text.includes('steak hache') || text.includes('boeuf hache')) {
    return { canonicalKey: 'steak_hache', rootName: 'steak haché 5%' };
  }
  if (text.includes('jambon') && (text.includes('blanc') || text.includes('cuit') || text.includes('porc') || text.includes('superieur'))) {
    return { canonicalKey: 'jambon_blanc', rootName: 'jambon blanc' };
  }
  if (text.includes('thon') && (text.includes('naturel') || text.includes('albacore') || text.includes('conserve') || text.includes('egoutte'))) {
    return { canonicalKey: 'thon_naturel', rootName: 'thon au naturel' };
  }
  if (text.includes('saumon')) return { canonicalKey: 'saumon', rootName: 'pavé de saumon' };
  if (text.includes('cabillaud') || text.includes('colin') || text.includes('merlu')) {
    return { canonicalKey: 'poisson_blanc', rootName: 'poisson blanc (cabillaud)' };
  }
  if (text.includes('crevette') || text.includes('crevettes')) return { canonicalKey: 'crevettes', rootName: 'crevettes' };
  if (text.includes('blanc d oeuf') || text.includes('blanc oeuf')) return { canonicalKey: 'blanc_oeuf', rootName: 'blanc d\'œuf' };
  if (text.includes('oeuf') || text.includes('oeufs')) return { canonicalKey: 'oeufs', rootName: 'œufs' };
  if (text.includes('tofu')) return { canonicalKey: 'tofu', rootName: 'tofu' };

  // 3. Starchy Carbs & Grains
  if (text.includes('wrap') || text.includes('tortilla') || text.includes('fajita')) {
    return { canonicalKey: 'wrap', rootName: 'wrap de blé' };
  }
  if (text.includes('pain') && text.includes('seigle')) return { canonicalKey: 'pain_seigle', rootName: 'pain de seigle' };
  if (text.includes('pain complet')) return { canonicalKey: 'pain_complet', rootName: 'pain complet' };
  if (text.includes('flocon') && text.includes('avoine')) return { canonicalKey: 'avoine', rootName: 'flocons d\'avoine' };
  if (text.includes('galette') && text.includes('riz')) return { canonicalKey: 'galette_riz', rootName: 'galettes de riz' };
  if (text.includes('riz basmati') || text.includes('riz blanc') || text.includes('riz thai')) {
    return { canonicalKey: 'riz_basmati', rootName: 'riz basmati' };
  }
  if (text.includes('pate') || text.includes('pates') || text.includes('spaghetti') || text.includes('penne')) {
    return { canonicalKey: 'pates', rootName: 'pâtes complètes' };
  }
  if (text.includes('patate douce')) return { canonicalKey: 'patate_douce', rootName: 'patate douce' };
  if (text.includes('pomme de terre')) return { canonicalKey: 'pomme_de_terre', rootName: 'pommes de terre' };
  if (text.includes('quinoa')) return { canonicalKey: 'quinoa', rootName: 'quinoa' };
  if (text.includes('lentille') || text.includes('lentilles')) return { canonicalKey: 'lentilles', rootName: 'lentilles' };
  if (text.includes('pois chiche') || text.includes('pois chiches')) return { canonicalKey: 'pois_chiches', rootName: 'pois chiches' };

  // 4. Healthy Fats & Nuts
  if (text.includes('avocat')) return { canonicalKey: 'avocat', rootName: 'avocat' };
  if (text.includes('amande') && !text.includes('boisson') && !text.includes('lait')) {
    return { canonicalKey: 'amandes', rootName: 'amandes' };
  }
  if (text.includes('cacahuete') || text.includes('peanut')) return { canonicalKey: 'beurre_cacahuetes', rootName: 'beurre de cacahuète' };
  if (text.includes('chia')) return { canonicalKey: 'chia', rootName: 'graines de chia' };
  if (text.includes('huile d olive') || text.includes('huile olive')) return { canonicalKey: 'huile_olive', rootName: 'huile d\'olive vierge' };

  // 5. Fruits & Vegetables
  if (text.includes('mache') || text.includes('roquette') || text.includes('salade')) {
    return { canonicalKey: 'mache_salade', rootName: 'mâche / salade verte' };
  }
  if (text.includes('tomate')) return { canonicalKey: 'tomates_cerises', rootName: 'tomates cerises' };
  if (text.includes('concombre')) return { canonicalKey: 'concombre', rootName: 'concombre' };
  if (text.includes('brocoli')) return { canonicalKey: 'brocoli', rootName: 'brocoli' };
  if (text.includes('haricot vert') || text.includes('haricots verts')) return { canonicalKey: 'haricots_verts', rootName: 'haricots verts' };
  if (text.includes('courgette')) return { canonicalKey: 'courgette', rootName: 'courgette' };
  if (text.includes('mais') && (text.includes('grain') || text.includes('doux'))) return { canonicalKey: 'mais_doux', rootName: 'maïs doux' };
  if (text.includes('banane')) return { canonicalKey: 'banane', rootName: 'banane' };
  if (text.includes('fruit rouge') || text.includes('fruits rouges')) return { canonicalKey: 'fruits_rouges', rootName: 'fruits rouges' };
  if (text.includes('pomme') && !text.includes('pomme de terre')) return { canonicalKey: 'pomme', rootName: 'pomme' };

  // Fallback: simplified alphanumeric token
  const simplified = text
    .replace(/\b(cuit|crue?|egoutte?|nature|entier|roti|vapeur|frais|surgelee?|bio|de|du|des|au|aux|en|et|a|la|le|les)\b/g, '')
    .trim()
    .replace(/\s+/g, '_');

  return { canonicalKey: simplified || normalize(food.name), rootName: food.name };
}

/**
 * Single authoritative lookup to check whether a catalog/pack food item is currently selected
 * (either directly by ID or via a canonical/brand/generic equivalent in allowedFoodIds).
 */
export function findSelectedFoodMatch(
  targetFood: Food,
  allowedFoodIds: string[],
  validFoodsMap: Map<string, Food>
): Food | null {
  if (allowedFoodIds.includes(targetFood.id)) {
    return validFoodsMap.get(targetFood.id) || targetFood;
  }
  const { canonicalKey } = getFoodCanonicalIdentity(targetFood);
  for (const id of allowedFoodIds) {
    const f = validFoodsMap.get(id);
    if (f && getFoodCanonicalIdentity(f).canonicalKey === canonicalKey) {
      return f;
    }
  }
  return null;
}

/**
 * Returns all selected IDs in allowedFoodIds that match targetFood directly or canonically.
 */
export function getMatchingSelectedIds(
  targetFood: Food,
  allowedFoodIds: string[],
  validFoodsMap: Map<string, Food>
): string[] {
  const { canonicalKey } = getFoodCanonicalIdentity(targetFood);
  return allowedFoodIds.filter(id => {
    if (id === targetFood.id) return true;
    const f = validFoodsMap.get(id);
    return Boolean(f && getFoodCanonicalIdentity(f).canonicalKey === canonicalKey);
  });
}

/**
 * Analyzes selected Prep My Meal dishes and extracts the staple foods they cover.
 * When a PMM is selected (e.g. Saumon & pâtes), its components are marked as covered
 * so that recommendations do not redundantly suggest them.
 */
export function extractPmmCoveredElements(selectedPmms: PrepMyMeal[]): Set<string> {
  const covered = new Set<string>();

  for (const pmm of selectedPmms) {
    const text = normalize(pmm.name);

    if (text.includes('saumon')) covered.add('saumon');
    if (text.includes('pate') || text.includes('pates') || text.includes('pasta')) covered.add('pates');
    if (text.includes('poulet')) covered.add('blanc_poulet');
    if (text.includes('dinde')) covered.add('blanc_dinde');
    if (text.includes('boeuf') || (text.includes('bolognaise') && !text.includes('vegan'))) covered.add('steak_hache');
    if (text.includes('vegan') || text.includes('tofu')) covered.add('tofu');
    if (text.includes('riz') || text.includes('paella') || text.includes('bowl')) covered.add('riz_basmati');
    if (text.includes('brocoli')) covered.add('brocoli');
    if (text.includes('nouille')) covered.add('pates');
    if (text.includes('cacahuete')) covered.add('beurre_cacahuetes');
    if (text.includes('fajita')) {
      covered.add('blanc_poulet');
      covered.add('riz_basmati');
    }
  }

  return covered;
}

/**
 * Returns all canonical keys currently covered by the user:
 * - Direct foods selected
 * - Branded foods selected (mapped to their generic equivalent key)
 * - Foods covered by selected Prep My Meal dishes
 */
export function getCoveredCanonicalKeys(
  allowedFoodIds: string[],
  validFoodsMap: Map<string, Food>,
  selectedPmms: PrepMyMeal[]
): Set<string> {
  const covered = new Set<string>();

  // 1. Covered from foods
  for (const id of allowedFoodIds) {
    const food = validFoodsMap.get(id);
    if (food) {
      const { canonicalKey } = getFoodCanonicalIdentity(food);
      covered.add(canonicalKey);
    }
  }

  // 2. Covered from PMMs
  const pmmCovered = extractPmmCoveredElements(selectedPmms);
  pmmCovered.forEach(key => covered.add(key));

  return covered;
}

/**
 * Helper to derive unified goal ('seche' | 'prise_de_masse' | 'maintien') from all profile fields.
 */
function resolveGoalPhase(settings?: UserSettings, objectiveOverride?: string): 'seche' | 'prise_de_masse' | 'maintien' {
  const raw = normalize(
    `${settings?.dietIntensity || ''} ${(settings as any)?.objective || ''} ${objectiveOverride || ''} ${settings?.activePhase || ''}`
  );
  if (raw.includes('seche') || raw.includes('perte') || raw.includes('deficit') || raw.includes('minceur')) {
    return 'seche';
  }
  if (raw.includes('masse') || raw.includes('prise') || raw.includes('surplus') || raw.includes('volume')) {
    return 'prise_de_masse';
  }
  return 'maintien';
}

/**
 * Builds dynamically ranked Quick Selection Packs strictly correlated with Général & Profil settings:
 * - Styles de repas favoris (all 10 mealTextures options)
 * - Desserts activés & types de desserts choisis (dessertPreference + dessertTypes)
 * - Collations (snacksCount)
 * - Organisation Meal Prep / Batch cooking & Variété
 * - Objectif (Sèche / Prise de masse / Maintien)
 * - Régime alimentaire (Végétarien, Vegan, Pescétarien, etc.)
 *
 * Every pack references exact verified Ciqual generic IDs (cooked/ready states) so zero items
 * are missing, duplicated, raw by mistake, or off-theme.
 */
export function getPersonalizedPacks(settings?: UserSettings, objectiveOverride?: string): PersonalizedPack[] {
  const textures = settings?.mealTextures || [];
  const explicitBreakfast = settings?.breakfastPreference;
  const snacks = Number(settings?.snacksCount ?? settings?.snackCount ?? 0);
  const prep = settings?.mealPrepPreference || 'instant';
  const variety = settings?.mealVariety || 'different';
  const cookingDesire = settings?.cookingDesire;
  const cookingDifficulty = settings?.cookingDifficulty;
  const goal = resolveGoalPhase(settings, objectiveOverride);
  const restriction = normalize(settings?.dietaryRestriction || '');
  const exclusions = (settings?.dietaryExclusions || []).map(normalize);

  const isVegan = restriction === 'vegan' || restriction === 'vegetalien' || exclusions.includes('vegan');
  const isVegetarian = restriction === 'vegetarian' || restriction === 'vegetarien' || exclusions.includes('vegetarien');
  const isPescatarian = restriction === 'pescatarian' || restriction === 'pescetarien' || exclusions.includes('pescetarien');
  const isNoMeat = isVegan || isVegetarian || isPescatarian || exclusions.includes('sans_viande');

  const wantsDessert = settings?.dessertPreference === 'oui';
  const chosenDessertTypes = settings?.dessertTypes && settings.dessertTypes.length > 0
    ? settings.dessertTypes
    : ['fruits_frais', 'skyr_laitage', 'compote', 'chocolat_noir'];

  // Build exact dessert pack items strictly matching chosen dessertTypes when desserts are enabled
  const dessertFoodIds: string[] = [];
  const dessertLabels: string[] = [];
  const activeDessertTypes = wantsDessert
    ? chosenDessertTypes
    : ['fruits_frais', 'skyr_laitage', 'compote', 'chocolat_noir'];

  if (activeDessertTypes.includes('fruits_frais')) {
    dessertFoodIds.push('gen_pomme', 'gen_banane', 'gen_fruits_rouges_surgeles');
    dessertLabels.push('fruits frais');
  }
  if (activeDessertTypes.includes('skyr_laitage')) {
    dessertFoodIds.push('gen_skyr_nature', 'gen_fromage_blanc_0', 'gen_yaourt_grec');
    dessertLabels.push('laitages protéinés');
  }
  if (activeDessertTypes.includes('compote')) {
    dessertFoodIds.push('gen_compote_pomme_ssa');
    dessertLabels.push('compote sans sucres ajoutés');
  }
  if (activeDessertTypes.includes('chocolat_noir')) {
    dessertFoodIds.push('gen_chocolat_noir_70');
    dessertLabels.push('chocolat noir 70%');
  }

  const basePacks: PersonalizedPack[] = [
    {
      id: 'pack_viandes_poissons',
      title: 'Viandes, Poissons, Riz & Pommes de terre',
      description: 'L\'assiette équilibrée de référence : viandes maigres, poissons variés, riz basmati, pommes de terre vapeur, légumes verts et huile d\'olive.',
      iconName: 'UtensilsCrossed',
      priorityScore: 55,
      targetFoodIds: [
        'gen_blanc_poulet_cuit',
        'gen_blanc_dinde_cuit',
        'gen_saumon_pave_cuit',
        'gen_cabillaud_cuit',
        'gen_riz_basmati_cuit',
        'gen_pomme_de_terre_vapeur',
        'gen_haricots_verts_cuits',
        'gen_brocoli_cuit',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'blanc de poulet cuit',
        'blanc de dinde cuit',
        'pavé de saumon',
        'cabillaud',
        'riz basmati cuit',
        'pomme de terre',
        'haricots verts',
        'brocoli',
        'huile d\'olive vierge'
      ]
    },
    {
      id: 'pack_salades',
      title: 'Salades Composées Fraîches',
      description: 'Base complète de salades rassasiantes : jeunes pousses, crudités croquantes, protéines prêtes à consommer, avocat et assaisonnement sain.',
      iconName: 'Salad',
      priorityScore: 52,
      targetFoodIds: [
        'gen_mache',
        'gen_roquette',
        'gen_tomates_cerises',
        'gen_concombre',
        'gen_avocat',
        'gen_oeuf_entier_cuit',
        'gen_thon_naturel_egoutte',
        'gen_blanc_poulet_cuit',
        'gen_mais_doux',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'mâche',
        'roquette',
        'tomates cerises',
        'concombre',
        'avocat',
        'oeuf entier cuit',
        'thon au naturel',
        'blanc de poulet cuit',
        'maïs doux',
        'huile d\'olive vierge'
      ]
    },
    {
      id: 'pack_wraps',
      title: 'Composition Wraps & Sandwichs',
      description: 'Wraps complets, pains à index glycémique modéré, garnitures protéinées, crudités et moutarde pour des repas rapides et équilibrés.',
      iconName: 'Sandwich',
      priorityScore: 52,
      targetFoodIds: [
        'gen_wrap_ble_complet',
        'gen_pain_complet',
        'gen_pain_seigle_complet',
        'gen_jambon_dinde',
        'gen_blanc_poulet_cuit',
        'gen_thon_naturel_egoutte',
        'gen_avocat',
        'gen_mache',
        'gen_tomates_cerises',
        'gen_moutarde_dijon'
      ],
      targetFoodSearchTerms: [
        'wrap',
        'pain complet',
        'pain de seigle',
        'dinde en tranches',
        'blanc de poulet cuit',
        'thon au naturel',
        'avocat',
        'mâche',
        'tomates cerises',
        'moutarde'
      ]
    },
    {
      id: 'pack_plats_sauce',
      title: 'Plats en Sauce & Mijotés Sains',
      description: 'Bases savoureuses et maîtrisées en calories : coulis de tomates nature, moutarde, pâtes complètes, riz basmati, protéines et légumes fondants.',
      iconName: 'Flame',
      priorityScore: 50,
      targetFoodIds: [
        'gen_blanc_poulet_cuit',
        'gen_steak_hache_5_cuit',
        'gen_pates_completes_cuit',
        'gen_riz_basmati_cuit',
        'gen_sauce_tomate_nature',
        'gen_moutarde_dijon',
        'gen_courgettes_cuites',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'blanc de poulet cuit',
        'steak haché',
        'pâtes complètes cuites',
        'riz basmati cuit',
        'coulis',
        'moutarde',
        'courgettes',
        'huile d\'olive vierge'
      ]
    },
    {
      id: 'pack_gratins',
      title: 'Gratins Équilibrés au Four',
      description: 'Pommes de terre, patate douce, légumes verts, filet de poulet, coulis de tomate et fromages dosés pour des gratins gourmands et calibrés.',
      iconName: 'Flame',
      priorityScore: 48,
      targetFoodIds: [
        'gen_pomme_de_terre_vapeur',
        'gen_patate_douce_cuite',
        'gen_courgettes_cuites',
        'gen_brocoli_cuit',
        'gen_blanc_poulet_cuit',
        'gen_emmental_rape',
        'gen_mozzarella',
        'gen_sauce_tomate_nature',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'pomme de terre',
        'patate douce',
        'courgettes',
        'brocoli',
        'blanc de poulet cuit',
        'emmental',
        'mozzarella',
        'coulis',
        'huile d\'olive vierge'
      ]
    },
    {
      id: 'pack_desserts',
      title: 'Desserts Équilibrés & Plaisir',
      description: wantsDessert
        ? `Calibré exactement selon vos choix de Général & Profil : ${dessertLabels.join(', ')}.`
        : 'Fruits frais, laitages protéinés, compote sans sucres ajoutés et chocolat noir 70% pour terminer le repas sans déséquilibrer vos macros.',
      iconName: 'Sparkles',
      priorityScore: 48,
      targetFoodIds: dessertFoodIds,
      targetFoodSearchTerms: [
        'pomme fraîche',
        'banane',
        'fruits rouges',
        'skyr',
        'fromage blanc 0',
        'yaourt grec',
        'compote',
        'chocolat noir'
      ]
    },
    {
      id: 'pack_repas_froids',
      title: 'Repas Froids & Sans Cuisson',
      description: 'Aliments prêts à assembler en 5 minutes : thon, crevettes, œufs durs, dinde en tranches, wraps, crudités et bons lipides.',
      iconName: 'Salad',
      priorityScore: 48,
      targetFoodIds: [
        'gen_thon_naturel_egoutte',
        'gen_crevettes_cuites',
        'gen_oeuf_entier_cuit',
        'gen_jambon_dinde',
        'gen_wrap_ble_complet',
        'gen_pain_seigle_complet',
        'gen_avocat',
        'gen_mache',
        'gen_concombre',
        'gen_tomates_cerises',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'thon au naturel',
        'crevettes',
        'oeuf entier cuit',
        'dinde en tranches',
        'wrap',
        'pain de seigle',
        'avocat',
        'mâche',
        'concombre',
        'tomates cerises',
        'huile d\'olive vierge'
      ]
    },
    {
      id: 'pack_batchcooking',
      title: 'Batch Cooking & Repas Chauds',
      description: 'Idéal pour cuisiner plusieurs portions à l\'avance : féculents cuits stables, viandes maigres et légumes faciles à réchauffer.',
      iconName: 'Flame',
      priorityScore: 50,
      targetFoodIds: [
        'gen_riz_basmati_cuit',
        'gen_pates_completes_cuit',
        'gen_patate_douce_cuite',
        'gen_blanc_poulet_cuit',
        'gen_steak_hache_5_cuit',
        'gen_haricots_verts_cuits',
        'gen_brocoli_cuit',
        'gen_courgettes_cuites',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'riz basmati cuit',
        'pâtes complètes cuites',
        'patate douce',
        'blanc de poulet cuit',
        'steak haché',
        'haricots verts',
        'brocoli',
        'courgettes',
        'huile d\'olive vierge'
      ]
    },
    {
      id: 'pack_petit_dej_sucre',
      title: 'Petit-Déjeuner Énergie & Porridge',
      description: 'Flocons d\'avoine, laitages protéinés, fruits frais/antioxydants, amandes et boisson végétale pour démarrer la journée en énergie.',
      iconName: 'Coffee',
      priorityScore: 50,
      targetFoodIds: [
        'gen_flocons_avoine',
        'gen_skyr_nature',
        'gen_fromage_blanc_0',
        'gen_fruits_rouges_surgeles',
        'gen_banane',
        'gen_amandes_entieres',
        'gen_boisson_amande_nature'
      ],
      targetFoodSearchTerms: [
        'flocons d\'avoine',
        'skyr',
        'fromage blanc 0',
        'fruits rouges',
        'banane',
        'amandes',
        'boisson amande'
      ]
    },
    {
      id: 'pack_petit_dej_sale',
      title: 'Petit-Déjeuner Salé Express',
      description: 'Œufs, blancs d\'œufs, pains complets, dinde en tranches, avocat et tomates cerises pour une glycémie stable toute la matinée.',
      iconName: 'Coffee',
      priorityScore: 48,
      targetFoodIds: [
        'gen_oeuf_entier_cuit',
        'gen_blanc_oeuf_cuit',
        'gen_pain_seigle_complet',
        'gen_pain_complet',
        'gen_jambon_dinde',
        'gen_avocat',
        'gen_tomates_cerises'
      ],
      targetFoodSearchTerms: [
        'oeuf entier cuit',
        'blanc d\'oeuf',
        'pain de seigle',
        'pain complet',
        'dinde en tranches',
        'avocat',
        'tomates cerises'
      ]
    },
    {
      id: 'pack_smoothies',
      title: 'Smoothies & Shakers Énergétiques',
      description: 'Boisson végétale, banane, fruits rouges, avoine, skyr, graines de chia et beurre de cacahuète pour des collations onctueuses et digestes.',
      iconName: 'Sparkles',
      priorityScore: 48,
      targetFoodIds: [
        'gen_boisson_amande_nature',
        'gen_banane',
        'gen_fruits_rouges_surgeles',
        'gen_flocons_avoine',
        'gen_skyr_nature',
        'gen_graines_chia',
        'gen_beurre_cacahuete'
      ],
      targetFoodSearchTerms: [
        'boisson amande',
        'banane',
        'fruits rouges',
        'flocons d\'avoine',
        'skyr',
        'graines de chia',
        'beurre de cacahuète'
      ]
    },
    {
      id: 'pack_collations_nomades',
      title: 'Collations Protéinées Nomades',
      description: 'Aliments pratiques à emporter au travail ou à l\'entraînement : satiété rapide sans aucune préparation.',
      iconName: 'Sparkles',
      priorityScore: 46,
      targetFoodIds: [
        'gen_amandes_entieres',
        'gen_skyr_nature',
        'gen_banane',
        'gen_pomme',
        'gen_galettes_riz',
        'gen_beurre_cacahuete'
      ],
      targetFoodSearchTerms: [
        'amandes',
        'skyr',
        'banane',
        'pomme fraîche',
        'galettes de riz',
        'beurre de cacahuète'
      ]
    },
    {
      id: 'pack_seche_volume',
      title: 'Sèche & Volume Alimentaire',
      description: 'Densité calorique maîtrisée et satiété maximale : protéines très maigres, pommes de terre vapeur, légumes verts et huile d\'olive.',
      iconName: 'Flame',
      priorityScore: 45,
      targetFoodIds: [
        'gen_blanc_poulet_cuit',
        'gen_blanc_dinde_cuit',
        'gen_cabillaud_cuit',
        'gen_crevettes_cuites',
        'gen_pomme_de_terre_vapeur',
        'gen_brocoli_cuit',
        'gen_haricots_verts_cuits',
        'gen_courgettes_cuites',
        'gen_mache',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'blanc de poulet cuit',
        'blanc de dinde cuit',
        'cabillaud',
        'crevettes',
        'pomme de terre',
        'brocoli',
        'haricots verts',
        'courgettes',
        'mâche',
        'huile d\'olive vierge'
      ]
    },
    {
      id: 'pack_masse_dense',
      title: 'Prise de Masse & Énergie Saine',
      description: 'Féculents denses, poissons gras, protéines complètes et oléagineux pour atteindre des apports caloriques élevés facilement.',
      iconName: 'Flame',
      priorityScore: 45,
      targetFoodIds: [
        'gen_riz_basmati_cuit',
        'gen_pates_completes_cuit',
        'gen_saumon_pave_cuit',
        'gen_steak_hache_5_cuit',
        'gen_oeuf_entier_cuit',
        'gen_flocons_avoine',
        'gen_amandes_entieres',
        'gen_beurre_cacahuete',
        'gen_banane',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'riz basmati cuit',
        'pâtes complètes cuites',
        'pavé de saumon',
        'steak haché',
        'oeuf entier cuit',
        'flocons d\'avoine',
        'amandes',
        'beurre de cacahuète',
        'banane',
        'huile d\'olive vierge'
      ]
    },
    {
      id: 'pack_vegetal',
      title: 'Protéines Végétales & Légumineuses',
      description: 'Tofu ferme, lentilles, pois chiches, quinoa, boisson soja, légumes verts et bons lipides végétaux riches en fibres.',
      iconName: 'Salad',
      priorityScore: 42,
      targetFoodIds: [
        'gen_tofu_nature',
        'gen_lentilles_cuites',
        'gen_pois_chiches_cuits',
        'gen_quinoa_cuit',
        'gen_boisson_soja_nature',
        'gen_avocat',
        'gen_brocoli_cuit',
        'gen_courgettes_cuites',
        'gen_amandes_entieres',
        'gen_graines_chia',
        'gen_huile_olive_vierge'
      ],
      targetFoodSearchTerms: [
        'tofu',
        'lentilles',
        'pois chiches',
        'quinoa',
        'boisson au soja',
        'avocat',
        'brocoli',
        'courgettes',
        'amandes',
        'graines de chia',
        'huile d\'olive vierge'
      ]
    }
  ];

  // Dynamically correlate scores and badges strictly with Général & Profil preferences
  return basePacks.map(pack => {
    let score = pack.priorityScore;
    let badge: string | undefined = undefined;
    let isPreferred = false;

    const markPreferred = (pts: number, label: string) => {
      score += pts;
      isPreferred = true;
      if (!badge) badge = label;
    };

    // 1. All 10 Styles de repas favoris (mealTextures)
    if (pack.id === 'pack_viandes_poissons' && textures.includes('Viandes / Poisson avec riz ou pommes de terre')) {
      markPreferred(50, 'Préféré (Viandes / Poissons & Féculents)');
    }
    if (pack.id === 'pack_salades' && textures.includes('Salades composées')) {
      markPreferred(48, 'Préféré (Salades composées)');
    }
    if (pack.id === 'pack_wraps' && textures.includes('Sandwichs et wraps')) {
      markPreferred(48, 'Préféré (Wraps & sandwichs)');
    }
    if (pack.id === 'pack_plats_sauce' && textures.includes('Plats en sauce')) {
      markPreferred(46, 'Préféré (Plats en sauce)');
    }
    if (pack.id === 'pack_gratins' && textures.includes('Gratins')) {
      markPreferred(46, 'Préféré (Gratins)');
    }
    if (pack.id === 'pack_smoothies' && textures.includes('Smoothies')) {
      markPreferred(46, 'Préféré (Smoothies)');
    }
    if (pack.id === 'pack_repas_froids' && (textures.includes('Repas froids') || cookingDesire === 'non' || cookingDifficulty === 'sans_cuisson')) {
      markPreferred(44, textures.includes('Repas froids') ? 'Préféré (Repas froids)' : 'Sans cuisson');
    }
    if (pack.id === 'pack_batchcooking') {
      const wantsWarm = textures.includes('Repas chauds');
      const wantsBatch = prep === 'plusieurs_portions' || prep === 'plusieurs_jours' || variety === 'repetitif' || variety === 'tres_repetitif';
      if (wantsWarm && wantsBatch) {
        markPreferred(48, 'Repas chauds & Batch Cooking');
      } else if (wantsWarm) {
        markPreferred(44, 'Préféré (Repas chauds)');
      } else if (wantsBatch) {
        markPreferred(36, 'Idéal Batch Cooking');
      }
    }

    // 2. Petit-déjeuner (only when explicitly chosen in mealTextures or breakfastPreference)
    if (pack.id === 'pack_petit_dej_sucre' && (textures.includes('Petit-déjeuner sucré') || explicitBreakfast === 'sucré')) {
      markPreferred(44, 'Préféré (Petit-déjeuner sucré)');
    }
    if (pack.id === 'pack_petit_dej_sale' && (textures.includes('Petit-déjeuner salé') || explicitBreakfast === 'salé')) {
      markPreferred(44, 'Préféré (Petit-déjeuner salé)');
    }

    // 3. Desserts activés (dessertPreference === 'oui')
    if (pack.id === 'pack_desserts' && wantsDessert) {
      markPreferred(47, 'Préféré (Desserts activés)');
    }

    // 4. Collations (snacksCount >= 1)
    if (snacks >= 1 && pack.id === 'pack_collations_nomades') {
      markPreferred(snacks >= 2 ? 38 : 30, `${snacks} collation${snacks > 1 ? 's' : ''} prévue${snacks > 1 ? 's' : ''}`);
    }
    if (snacks >= 2 && pack.id === 'pack_smoothies') {
      score += 18;
      if (!badge) badge = `${snacks} collations prévues`;
      isPreferred = true;
    }

    // 5. Objectif (Sèche / Prise de masse)
    if (goal === 'seche' && pack.id === 'pack_seche_volume') {
      markPreferred(36, 'Ciblé Objectif Sèche');
    } else if (goal === 'prise_de_masse' && pack.id === 'pack_masse_dense') {
      markPreferred(36, 'Ciblé Prise de Masse');
    }

    // 6. Régime spécial (Végétarien / Vegan / Pescétarien)
    if (pack.id === 'pack_vegetal' && (isVegan || isVegetarian || exclusions.includes('sans_viande'))) {
      markPreferred(55, isVegan ? 'Adapté régime Vegan' : 'Adapté régime Végétarien');
    }
    if (isVegan || isVegetarian) {
      if (pack.id === 'pack_viandes_poissons' || pack.id === 'pack_plats_sauce' || pack.id === 'pack_masse_dense' || pack.id === 'pack_seche_volume') {
        score -= 35;
      }
    } else if (isPescatarian && pack.id === 'pack_plats_sauce') {
      score -= 20;
    }

    return {
      ...pack,
      priorityScore: score,
      badge,
      isPreferred
    };
  }).sort((a, b) => b.priorityScore - a.priorityScore);
}

/**
 * Calculates smart, complementary food recommendations.
 * 1. Analyzes what is ALREADY covered by the user's selected foods AND Prep My Meal dishes.
 * 2. Identifies remaining unfulfilled pillars (lean protein, healthy carbs, fibers/greens, essential fats, snacks).
 * 3. Never recommends a food that is already in selections (or replaced with a brand).
 * 4. Deduplicates strictly by canonical food identity (each food appears at most ONCE).
 * 5. Returns a short, curated list of 0 to 6 items. If everything is covered, returns [].
 */
export function getComplementaryRecommendations(params: {
  allGenericFoods: Food[];
  allowedFoodIds: string[];
  validFoodsMap: Map<string, Food>;
  selectedPmms: PrepMyMeal[];
  settings?: UserSettings;
}): ComplementaryFoodItem[] {
  const { allGenericFoods, allowedFoodIds, validFoodsMap, selectedPmms, settings } = params;

  // 1. Gather all covered canonical keys
  const coveredKeys = getCoveredCanonicalKeys(allowedFoodIds, validFoodsMap, selectedPmms);

  // 2. Identify covered pillars
  const hasLeanProtein = ['blanc_poulet', 'blanc_dinde', 'thon_naturel', 'poisson_blanc', 'crevettes', 'tofu', 'oeufs', 'blanc_oeuf', 'steak_hache'].some(k => coveredKeys.has(k));
  const hasFattyFishOrOmega3 = ['saumon'].some(k => coveredKeys.has(k));
  const hasStarchyCarbs = ['riz_basmati', 'avoine', 'patate_douce', 'pomme_de_terre', 'pain_seigle', 'pain_complet', 'pates', 'quinoa', 'lentilles', 'pois_chiches', 'wrap'].some(k => coveredKeys.has(k));
  const hasVegetables = ['mache', 'roquette', 'mache_salade', 'tomates_cerises', 'concombre', 'brocoli', 'haricots_verts', 'courgette'].some(k => coveredKeys.has(k));
  const hasHealthyFats = ['huile_olive', 'avocat', 'amandes', 'beurre_cacahuetes', 'chia'].some(k => coveredKeys.has(k));
  const hasDairyOrSnack = ['skyr', 'fromage_blanc', 'yaourt_grec', 'banane', 'pomme', 'fruits_rouges', 'compote', 'chocolat_noir', 'boisson_amande', 'galette_riz'].some(k => coveredKeys.has(k));

  const snacksCount = Number(settings?.snacksCount ?? settings?.snackCount ?? 0);
  const textures = settings?.mealTextures || [];

  // 3. Pool of candidate generic foods with single clean canonical identity
  const canonicalMap = new Map<string, { food: Food; tags: string[] }>();

  // Helper to register clean candidate
  for (const food of allGenericFoods) {
    if (food.family === 'Compléments') continue;
    const check = checkFoodRestriction(food, settings);
    if (!check.compliant) continue;

    const { canonicalKey } = getFoodCanonicalIdentity(food);
    // Strict exclusion: never suggest an already selected food!
    if (coveredKeys.has(canonicalKey)) continue;

    if (!canonicalMap.has(canonicalKey)) {
      canonicalMap.set(canonicalKey, { food, tags: [] });
    }
  }

  // 4. Score and select complementary items to balance the diet
  const suggestions: ComplementaryFoodItem[] = [];
  const addedCanonical = new Set<string>();

  const tryAdd = (key: string, reason: string, pillar: ComplementaryFoodItem['pillar'], defaultTags: string[] = []) => {
    if (coveredKeys.has(key) || addedCanonical.has(key)) return;
    const entry = canonicalMap.get(key);
    if (!entry) return;

    addedCanonical.add(key);
    suggestions.push({
      food: entry.food,
      canonicalKey: key,
      reason,
      pillar,
      tags: [...new Set([...entry.tags, ...defaultTags])]
    });
  };

  // --- PILLAR 1: VEGETABLES & FIBERS (Often neglected, vital for satiety & gut health) ---
  if (!hasVegetables) {
    if (textures.includes('Salades composées') || textures.includes('Sandwichs et wraps')) {
      tryAdd('mache_salade', 'Légume vert doux, riche en fibres et minéraux sans cuisson', 'veggie', ['Salades & Wraps']);
      tryAdd('tomates_cerises', 'Riches en antioxydants et fraîcheur pour vos plats', 'veggie', ['Salades & Wraps']);
    } else {
      tryAdd('brocoli', 'Légume volumateur dense en micronutriments et très rassasiant', 'veggie', ['Légumes chauds']);
      tryAdd('haricots_verts', 'Excellente source de fibres digestes pour équilibrer vos repas', 'veggie', ['Accompagnement']);
    }
  } else if (!coveredKeys.has('brocoli') && !coveredKeys.has('haricots_verts') && settings?.cookingDifficulty !== 'sans_cuisson') {
    // Add 1 complementary warm veggie if only raw salad is selected
    tryAdd('brocoli', 'Légume cuit idéal en complément de vos protéines chaudes', 'veggie', ['Fibres & Satiété']);
  }

  // --- PILLAR 2: LEAN PROTEIN SOURCE ---
  if (!hasLeanProtein) {
    if (settings?.dietaryExclusions?.includes('sans_viande') || settings?.dietaryRestriction === 'végétarien') {
      tryAdd('oeufs', 'Protéine de référence à valeur biologique maximale', 'protein', ['Protéines végétariennes']);
      tryAdd('tofu', 'Protéine végétale complète et digeste', 'protein', ['Végétal']);
    } else {
      tryAdd('blanc_poulet', 'Protéine pure ultra-maigre indispensable pour vos apports quotidiens', 'protein', ['Protéine maigre']);
      tryAdd('thon_naturel', 'Pratique, rapide sans cuisson et très riche en acides aminés', 'protein', ['Pratique & Rapide']);
    }
  } else if (!coveredKeys.has('oeufs')) {
    // Eggs are versatile and fit both breakfast, salads, wraps
    tryAdd('oeufs', 'Source complète de protéines et choline pour vos repas ou petits-déjeuners', 'protein', ['Polyvalent']);
  }

  // --- PILLAR 3: HEALTHY FATS / OMEGA-3 ---
  if (!hasFattyFishOrOmega3 && !coveredKeys.has('saumon')) {
    const isFishAllowed = !settings?.dietaryExclusions?.some(e => e.includes('poisson'));
    if (isFishAllowed) {
      tryAdd('saumon', 'Apport privilégié en oméga-3 essentiels et protéines nobles', 'fat', ['Oméga-3']);
    }
  }
  if (!hasHealthyFats) {
    tryAdd('huile_olive', 'Lipides mono-insaturés indispensables pour l\'équilibre hormonal', 'fat', ['Assaisonnement sain']);
    tryAdd('amandes', 'Riches en magnésium, vitamine E et bonnes graisses protectrices', 'fat', ['Oléagineux']);
  }

  // --- PILLAR 4: COMPLEX STARCHY CARBS ---
  if (!hasStarchyCarbs) {
    if (textures.includes('Sandwichs et wraps')) {
      tryAdd('wrap', 'Féculent pratique pour préparer vos repas en quelques minutes', 'carb', ['Wraps']);
      tryAdd('pain_seigle', 'Pain à index glycémique modéré pour une diffusion d\'énergie prolongée', 'carb', ['Glucides lents']);
    } else {
      tryAdd('riz_basmati', 'Féculent très digeste, base classique du repas équilibré', 'carb', ['Énergie stable']);
      tryAdd('patate_douce', 'Riche en bêta-carotène et potassium, indice glycémique modéré', 'carb', ['Vitalité']);
    }
  } else if (!coveredKeys.has('avoine') && (settings?.breakfastPreference === 'sucré' || textures.includes('Petit-déjeuner sucré'))) {
    tryAdd('avoine', 'Glucide lent parfait pour le petit-déjeuner ou le porridge', 'carb', ['Petit-déjeuner']);
  }

  // --- PILLAR 5: SNACK / BREAKFAST / DAIRY ---
  if (snacksCount > 0 || settings?.breakfastPreference === 'sucré') {
    if (!hasDairyOrSnack) {
      tryAdd('skyr', 'Produit laitier riche en protéines, 0% matière grasse pour vos collations', 'snack', ['Collation']);
      tryAdd('fruits_rouges', 'Très faibles en calories, gorgés de polyphénols antioxydants', 'snack', ['Antioxydants']);
      tryAdd('banane', 'Recharge rapide en glycogène et potassium avant ou après effort', 'snack', ['Énergie rapide']);
    } else if (!coveredKeys.has('fruits_rouges') && !coveredKeys.has('banane')) {
      tryAdd('fruits_rouges', 'Fruits antioxydants pour agrémenter vos collations sans excès calorique', 'snack', ['Micronutriments']);
    }
  }

  // Limit to at most 6 carefully chosen, distinct complementary foods
  return suggestions.slice(0, 6);
}

/**
 * Resolves foods from the generic catalog for a personalized pack.
 * Uses authoritative targetFoodIds first (guaranteed exact Ciqual reference, cooked/ready states,
 * zero missing or wrong items), with search-term fallback if needed.
 * Checks dietary restrictions and ensures zero canonical duplicates within the pack.
 */
export function resolvePersonalizedPackFoods(
  pack: PersonalizedPack,
  allGenericFoods: Food[],
  settings?: UserSettings
): {
  allMatched: Food[];
  allowed: Food[];
  excluded: { food: Food; reason: string }[];
} {
  const matchingFoods: Food[] = [];
  const addedCanonical = new Set<string>();
  const genericById = new Map<string, Food>();
  allGenericFoods.forEach(f => genericById.set(f.id, f));

  const pushCleanFood = (best: Food) => {
    const { canonicalKey } = getFoodCanonicalIdentity(best);
    if (!addedCanonical.has(canonicalKey)) {
      addedCanonical.add(canonicalKey);
      matchingFoods.push({
        ...best,
        kcal: Math.round(Number(best.kcal) || 0),
        protein: Number((Number(best.protein) || 0).toFixed(1)),
        carbs: Number((Number(best.carbs) || 0).toFixed(1)),
        fat: Number((Number(best.fat) || 0).toFixed(1))
      });
    }
  };

  if (Array.isArray(pack.targetFoodIds) && pack.targetFoodIds.length > 0) {
    for (const id of pack.targetFoodIds) {
      const exact = genericById.get(id);
      if (exact) {
        pushCleanFood(exact);
      }
    }
  } else {
    for (const term of pack.targetFoodSearchTerms) {
      const cleanTerm = normalize(term);

      const candidates = allGenericFoods.filter(f => {
        if (f.family === 'Compléments') return false;
        const fName = normalize(f.name);
        const fSearch = normalize(f.searchName || '');
        return fName.includes(cleanTerm) || fSearch.includes(cleanTerm);
      });

      if (candidates.length > 0) {
        // Prefer Ciqual reference ('gen_'), cooked/ready over raw, exact prefix match, then concise name
        candidates.sort((a, b) => {
          const aGen = a.id.startsWith('gen_') ? 1 : 0;
          const bGen = b.id.startsWith('gen_') ? 1 : 0;
          if (bGen !== aGen) return bGen - aGen;

          const aRaw = a.preparationState === 'cru' && (a.family?.includes('Viande') || a.family?.includes('Riz') || a.family?.includes('Pâtes')) ? 1 : 0;
          const bRaw = b.preparationState === 'cru' && (b.family?.includes('Viande') || b.family?.includes('Riz') || b.family?.includes('Pâtes')) ? 1 : 0;
          if (aRaw !== bRaw) return aRaw - bRaw;

          const aName = normalize(a.name);
          const bName = normalize(b.name);
          const aStarts = aName.startsWith(cleanTerm) ? 1 : 0;
          const bStarts = bName.startsWith(cleanTerm) ? 1 : 0;
          if (bStarts !== aStarts) return bStarts - aStarts;

          return aName.length - bName.length;
        });

        pushCleanFood(candidates[0]);
      }
    }
  }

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
 * Classifies a supplement into a high-level physiological family.
 */
export function getSupplementFamily(s: Supplement): string {
  const n = normalize(s.name);
  if (n.includes('whey') || n.includes('proteine') || n.includes('caseine') || n.includes('gainer')) {
    return 'Protéines & Poudres';
  }
  if (n.includes('creatine') || n.includes('creapure')) {
    return 'Force & Créatine';
  }
  if (n.includes('bcaa') || n.includes('eaa') || n.includes('glutamine') || n.includes('citrulline') || n.includes('arginine') || n.includes('beta-alanine') || n.includes('taurine') || n.includes('hmb') || n.includes('peptopro') || n.includes('tyrosine')) {
    return 'Acides aminés & BCAA';
  }
  if (n.includes('collagene') || n.includes('articulation') || n.includes('curcumine') || n.includes('glucosamine') || n.includes('chondroitine') || n.includes('msm') || n.includes('boswellia') || n.includes('hyaluronique')) {
    return 'Articulations & Tendons';
  }
  if (n.includes('sommeil') || n.includes('melatonine') || n.includes('glycine') || n.includes('ashwagandha') || n.includes('zmb') || n.includes('valeriane') || n.includes('passiflore') || n.includes('millepertuis')) {
    return 'Sommeil & Récupération';
  }
  if (n.includes('pre-workout') || n.includes('electrolyte') || n.includes('rhodiola') || n.includes('ginseng') || n.includes('the vert') || n.includes('maca') || n.includes('tribulus')) {
    return 'Énergie & Pré-entraînement';
  }
  if (n.includes('bruleur') || n.includes('carnitine') || n.includes('drainer')) {
    return 'Sèche & Définition';
  }
  if (n.includes('biotics') || n.includes('digestion') || n.includes('foie') || n.includes('chardon') || n.includes('detox')) {
    return 'Digestion & Équilibre';
  }
  return 'Santé & Vitalité';
}

/**
 * Helper to extract structured health, performance, sleep, stress, joint, and digestion signals
 * from the member's Bilan de Forme, UserSettings, objective, and optional sport questionnaire.
 */
function analyzeMemberSupplementSignals(
  settings?: UserSettings,
  memberBilan?: any,
  objective?: string,
  sportQuestionnaire?: any
) {
  const rawObj = normalize(objective || settings?.dietIntensity || '');
  const bilanObj = normalize(memberBilan?.objectifPrioritaire || '');
  const bilanResults = (memberBilan?.resultatsRecherches || []).map((r: string) => normalize(r));
  const bilanRessentis = (memberBilan?.ressentis || []).map((r: string) => normalize(r));
  const bilanConstraints = normalize(memberBilan?.contraintesPhysiquesDetails || '');
  const sportConstraints = normalize(sportQuestionnaire?.nouvellesContraintesDetails || '');
  const bilanActivity = normalize(`${memberBilan?.activitePhysiqueNiveau || ''} ${memberBilan?.activitePhysiqueDetails || ''}`);
  const bilanSleep = normalize(memberBilan?.sommeil || '');
  const bilanAlim = normalize(`${memberBilan?.alimentationType || ''} ${memberBilan?.alimentationContraintes || ''}`);
  const allBilanText = [
    bilanObj,
    ...bilanResults,
    ...bilanRessentis,
    bilanConstraints,
    sportConstraints,
    bilanActivity,
    bilanSleep,
    bilanAlim,
    normalize(memberBilan?.declic || ''),
    normalize(memberBilan?.impactAttendu || '')
  ].join(' ');

  const trainingDays = Math.max(
    Number(settings?.trainingDaysPerWeek ?? settings?.trainingDays ?? 0) || 0,
    Number(memberBilan?.frequenceHebdo ?? 0) || 0
  );
  const age = Number(settings?.age ?? 0) || 0;
  const stressLevel = Number(memberBilan?.stress ?? 0) || 0;
  const proteinTarget = Number(settings?.proteinTarget ?? 0) || 0;
  const restriction = normalize(settings?.dietaryRestriction || memberBilan?.alimentationContraintes || '');
  const isPlantProteinPreferred =
    restriction.includes('vegan') ||
    restriction.includes('vegetalien') ||
    restriction.includes('sans_lactose') ||
    restriction.includes('lactose') ||
    (settings?.intolerances || []).some(i => normalize(i).includes('lactose'));

  const isSeche =
    rawObj.includes('seche') ||
    rawObj.includes('perte') ||
    rawObj.includes('deficit') ||
    bilanObj.includes('perte') ||
    bilanObj.includes('poids') ||
    bilanObj.includes('seche') ||
    bilanObj.includes('gras') ||
    bilanObj.includes('affiner') ||
    bilanResults.some((r: string) => r.includes('perte') || r.includes('minceur') || r.includes('gras') || r.includes('ventre') || r.includes('affiner'));

  const isMassOrMuscle =
    rawObj.includes('masse') ||
    rawObj.includes('prise') ||
    bilanObj.includes('muscle') ||
    bilanObj.includes('masse') ||
    bilanObj.includes('force') ||
    bilanObj.includes('volume') ||
    bilanResults.some((r: string) => r.includes('muscle') || r.includes('masse') || r.includes('force') || r.includes('tonif') || r.includes('dessin'));

  const wantsPerformance =
    trainingDays >= 2 ||
    isMassOrMuscle ||
    settings?.activityLevel === 'actif' ||
    settings?.activityLevel === 'très_actif' ||
    bilanActivity.includes('intense') ||
    bilanActivity.includes('modere') ||
    bilanActivity.includes('musculation') ||
    bilanActivity.includes('sport') ||
    bilanObj.includes('perform') ||
    bilanObj.includes('energie') ||
    bilanResults.some((r: string) => r.includes('perform') || r.includes('force') || r.includes('endurance') || r.includes('puissance') || r.includes('athlet')) ||
    Boolean(sportQuestionnaire?.pratiqueMusculation && normalize(sportQuestionnaire.pratiqueMusculation) !== 'non');

  const hasJointOrPain =
    (Boolean(memberBilan?.contraintesPhysiquesDetails?.trim()) && memberBilan?.aucuneContrainte !== true) ||
    Boolean(sportQuestionnaire?.nouvellesContraintesDetails?.trim()) ||
    /douleur|genou|dos|lombaire|epaule|tendon|articulation|raideur|blessure|hernie|cervical|poignet|cheville/.test(allBilanText) ||
    Boolean(settings?.dietaryExclusions?.some(e => normalize(e).includes('articulation')));

  const hasStressOrPoorSleep =
    stressLevel >= 6 ||
    /mauvais|court|agite|insomnie|difficile|reveil|peu|moins de 6|5h|6h/.test(bilanSleep) ||
    /stress|anxie|fatigue|epuise|sommeil|nerveux|tension|charge mentale|manque d energie|manque d'energie/.test(allBilanText);

  const hasLowEnergyOrEndurance =
    /fatigue|manque d energie|manque d'energie|dynamisme|vitalite|tonus|cardio|endurance|course|velo|running|hiit|crossfit/.test(allBilanText) ||
    memberBilan?.conditionPhysique === 'Mauvaise';

  const hasDigestionNeed =
    /digestion|ballonnement|ventre gonfle|transit|intestin|desordonne|grignotage/.test(allBilanText);

  return {
    trainingDays,
    age,
    stressLevel,
    proteinTarget,
    isPlantProteinPreferred,
    isSeche,
    isMassOrMuscle,
    wantsPerformance,
    hasJointOrPain,
    hasStressOrPoorSleep,
    hasLowEnergyOrEndurance,
    hasDigestionNeed,
    rawConstraintsText: (memberBilan?.contraintesPhysiquesDetails || sportQuestionnaire?.nouvellesContraintesDetails || '').trim()
  };
}

/**
 * Generates personalized supplement packs based on member profile, Bilan de Forme, and goals.
 */
export function getPersonalizedSupplementPacks(
  settings?: UserSettings,
  memberBilan?: any,
  objective?: string,
  sportQuestionnaire?: any
): SupplementPack[] {
  const sig = analyzeMemberSupplementSignals(settings, memberBilan, objective, sportQuestionnaire);

  const packs: SupplementPack[] = [
    {
      id: 'pack_sup_sante',
      title: 'Pack Santé & Vitalité Fondamentale',
      description: 'La base indispensable pour tout le monde : Oméga 3, Magnésium, Vitamine D3 K2 et Multivitamines pour la santé cardiovasculaire, nerveuse et immunitaire.',
      badge: 'Essentiel Santé (Pour Tous)',
      priorityScore: 115,
      iconName: 'ShieldCheck',
      targetSupplementIds: ['sup_44', 'sup_45', 'sup_46', 'sup_43']
    },
    {
      id: 'pack_sup_force',
      title: 'Pack Force, Performance & Hypertrophie',
      description: 'Créatine Creapure et protéines ultra-pures pour maximiser la force, la puissance, les gains musculaires et la récupération entre les séances.',
      badge: sig.isMassOrMuscle
        ? 'Priorité Prise de Muscle'
        : sig.wantsPerformance
        ? 'Recommandé Performance'
        : 'Performance & Force',
      priorityScore: sig.isMassOrMuscle ? 128 : (sig.wantsPerformance ? 110 : 78),
      iconName: 'Dumbbell',
      targetSupplementIds: ['sup_54', sig.isPlantProteinPreferred ? 'sup_9' : 'sup_0', 'sup_24', 'sup_30']
    },
    {
      id: 'pack_sup_recup',
      title: 'Pack Récupération Profonde, Stress & Sommeil',
      description: 'Favorise l\'apaisement nerveux, la régulation du stress, la régénération nocturne et un sommeil véritablement réparateur.',
      badge: sig.hasStressOrPoorSleep ? 'Priorité Bilan (Stress / Sommeil)' : 'Anti-fatigue & Sommeil',
      priorityScore: sig.hasStressOrPoorSleep ? 124 : 90,
      iconName: 'Moon',
      targetSupplementIds: ['sup_45', 'sup_56', 'sup_55', 'sup_49']
    },
    {
      id: 'pack_sup_articulations',
      title: 'Pack Articulations, Tendons & Mobilité',
      description: 'Renforce les tissus conjonctifs, protège les cartilages soumis aux charges et prévient l\'inconfort articulaire au quotidien.',
      badge: sig.hasJointOrPain ? 'Protection Articulaire Prioritaire' : 'Mobilité & Confort',
      priorityScore: sig.hasJointOrPain ? 130 : (sig.age >= 35 ? 96 : 75),
      iconName: 'Activity',
      targetSupplementIds: ['sup_13', 'sup_58', 'sup_57', 'sup_47']
    },
    {
      id: 'pack_sup_seche',
      title: 'Pack Sèche, Métabolisme & Définition',
      description: 'Soutient la dépense énergétique, l\'oxydation des graisses et préserve la masse musculaire pendant la phase de perte de gras.',
      badge: sig.isSeche ? 'Priorité Objectif Sèche' : 'Définition Musculaire',
      priorityScore: sig.isSeche ? 126 : 62,
      iconName: 'Flame',
      targetSupplementIds: ['sup_98', 'sup_63', 'sup_24', 'sup_44']
    },
    {
      id: 'pack_sup_energie',
      title: 'Pack Énergie, Focus & Endurance',
      description: 'Un soutien ciblé avant et pendant l\'effort pour améliorer la congestion, l\'hydratation cellulaire et lutter contre les coups de fatigue.',
      badge: sig.hasLowEnergyOrEndurance ? 'Boost Énergie & Vitalité' : 'Boost & Intensité',
      priorityScore: sig.hasLowEnergyOrEndurance ? 105 : 70,
      iconName: 'Zap',
      targetSupplementIds: ['sup_41', 'sup_28', 'sup_94', 'sup_31']
    }
  ];

  return packs.sort((a, b) => b.priorityScore - a.priorityScore);
}

/**
 * Returns prioritized unit supplement recommendations based on universal health essentials
 * PLUS tailored picks driven by the member's Bilan de Forme, goals, training frequency, and profile.
 * Always returns a rich, relevant selection (never empty).
 */
export function getRecommendedSupplements(
  supplements: Supplement[],
  settings?: UserSettings,
  memberBilan?: any,
  objective?: string,
  sportQuestionnaire?: any
): RecommendedSupplementItem[] {
  const supMap = new Map<string, Supplement>();
  supplements.forEach(s => supMap.set(s.id, s));

  const sig = analyzeMemberSupplementSignals(settings, memberBilan, objective, sportQuestionnaire);
  const items: RecommendedSupplementItem[] = [];
  const addedIds = new Set<string>();

  const tryAdd = (id: string, reason: string, categoryTag: string, priority: number) => {
    if (addedIds.has(id)) return;
    const sup = supMap.get(id);
    if (!sup) return;
    addedIds.add(id);
    items.push({ supplement: sup, reason, categoryTag, priority });
  };

  // 1. BASE SANTÉ UNIVERSELLE (recommandée pour TOUT LE MONDE)
  tryAdd(
    'sup_44',
    'Essentiel santé pour tous : protège le cœur, soutient les fonctions cérébrales et limite l\'inflammation au quotidien.',
    'Essentiel Santé',
    100
  );

  tryAdd(
    'sup_45',
    sig.hasStressOrPoorSleep
      ? 'Indispensable santé & anti-stress : particulièrement indiqué au vu de votre niveau de stress/sommeil pour détendre le système nerveux et réduire la fatigue.'
      : 'Essentiel santé pour tous : soutient le système nerveux, lutte contre la fatigue et optimise la récupération musculaire.',
    'Essentiel Santé',
    98
  );

  // 2. PERFORMANCE / SPORT / FORCE -> CRÉATINE CREAPURE
  if (sig.wantsPerformance) {
    const trainLabel =
      sig.trainingDays >= 2
        ? `avec vos ${sig.trainingDays} séances/semaine`
        : 'pour soutenir vos objectifs sportifs';
    tryAdd(
      'sup_54',
      `Référence n°1 pour la performance (${trainLabel}) : augmente la force, la puissance musculaire et accélère la récupération.`,
      'Performance & Force',
      96
    );
  }

  // 3. ADAPTATIONS CIBLÉES SELON LE BILAN DE FORME & LES QUESTIONS
  // Articulations / Douleurs / Contraintes physiques / Âge >= 35 / Volume élevé
  if (sig.hasJointOrPain) {
    const detailSnippet = sig.rawConstraintsText
      ? ` (adapté à vos contraintes : ${sig.rawConstraintsText.slice(0, 60)}${sig.rawConstraintsText.length > 60 ? '…' : ''})`
      : '';
    tryAdd(
      'sup_13',
      `Peptides de collagène brevetés (Peptan) pour nourrir tendons, ligaments et cartilages${detailSnippet}.`,
      'Bilan • Articulations',
      95
    );
    tryAdd(
      'sup_58',
      'Synergie ciblée confort articulaire et mobilité en réponse aux sensibilités signalées dans votre bilan.',
      'Bilan • Articulations',
      90
    );
  } else if (sig.age >= 35 || sig.trainingDays >= 4) {
    tryAdd(
      'sup_13',
      sig.age >= 35
        ? 'Prévention articulaire et élasticité des tissus recommandée dès 35 ans pour protéger tendons et cartilages.'
        : 'Protège les tendons et articulations fortement sollicités par votre fréquence d\'entraînement élevée.',
      'Protection Articulaire',
      88
    );
  }

  // Stress / Sommeil / Fatigue nerveuse
  if (sig.hasStressOrPoorSleep) {
    tryAdd(
      'sup_56',
      'Recommandé suite à votre bilan (stress / fatigue / sommeil) : régule le cortisol, apaise la tension nerveuse et favorise la récupération.',
      'Bilan • Stress & Sommeil',
      94
    );
    tryAdd(
      'sup_55',
      'Acide aminé apaisant pris le soir pour améliorer la profondeur du sommeil et la régénération tissulaire.',
      'Bilan • Sommeil',
      89
    );
  }

  // Sèche / Perte de gras
  if (sig.isSeche) {
    tryAdd(
      'sup_98',
      'Ciblé pour votre objectif perte de gras : soutient la dépense énergétique et la thermogenèse durant le déficit calorique.',
      'Objectif Sèche',
      92
    );
    tryAdd(
      'sup_63',
      'Accompagne la mobilisation des graisses en énergie lors de vos séances et journées actives.',
      'Objectif Sèche',
      83
    );
  }

  // Protéines pratiques (respecte régime végétal / sans lactose)
  if (sig.proteinTarget >= 115 || sig.isMassOrMuscle || sig.trainingDays >= 3) {
    if (sig.isPlantProteinPreferred) {
      tryAdd(
        'sup_9',
        'Source protéique végétale digeste et sans lactose pour atteindre facilement votre quota quotidien de protéines.',
        'Protéines Végétales',
        87
      );
    } else {
      tryAdd(
        'sup_0',
        'Protéine ultra-filtrée très digeste (94%) pour atteindre facilement votre objectif protéique autour des séances ou en collation.',
        'Protéines Pures',
        87
      );
    }
  }

  // Énergie / Endurance / Dynamisme
  if (sig.hasLowEnergyOrEndurance) {
    tryAdd(
      'sup_94',
      'Hydratation cellulaire et minéraux clés pour lutter contre les baisses d\'énergie et soutenir vos efforts cardio/muscu.',
      'Bilan • Énergie',
      85
    );
  }

  // Digestion / Confort intestinal
  if (sig.hasDigestionNeed) {
    tryAdd(
      'sup_60',
      'Soutient le confort digestif et l\'assimilation des nutriments suite aux indications de votre bilan.',
      'Bilan • Digestion',
      86
    );
  }

  // 4. COMPLÉMENTS SANTÉ COMPLÉMENTAIRES (garantissent toujours une sélection complète et pertinente)
  tryAdd(
    'sup_46',
    'Soutient l\'immunité, la solidité osseuse et la fonction musculaire toute l\'année.',
    'Santé & Immunité',
    84
  );

  tryAdd(
    'sup_43',
    'Comble les micro-carences en vitamines et minéraux pour maintenir énergie, métabolisme et défenses naturelles.',
    'Base Micronutrition',
    82
  );

  if (!addedIds.has('sup_56')) {
    tryAdd(
      'sup_56',
      'Plante adaptogène reconnue pour mieux gérer la charge mentale, le stress quotidien et améliorer la récupération.',
      'Équilibre & Sérénité',
      76
    );
  }

  return items.sort((a, b) => b.priority - a.priority);
}
