import { Food } from '../types';
import { genericFoodsDB } from '../data/genericFoodsDB';

/**
 * Normalizes text for search and matching.
 */
function normalize(str: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Returns generic foods only from a food list (ensuring genericFoodsDB are always present).
 */
export function getGenericFoodsOnly(allFoods: Food[]): Food[] {
  const genericMap = new Map<string, Food>();
  const canonicalSeen = new Map<string, string>(); // canonicalKey -> id
  
  // 1. Add reference Ciqual generics first
  for (const f of genericFoodsDB) {
    genericMap.set(f.id, f);
    const key = getFoodGenericKey(f);
    if (key && !canonicalSeen.has(key)) {
      canonicalSeen.set(key, f.id);
    }
  }

  // 2. Add any other foods explicitly flagged as generic only if no Ciqual reference exists
  for (const f of allFoods) {
    if ((f.foodType === 'generic' || !f.brand || f.brand === 'Générique') && !genericMap.has(f.id)) {
      if (f.family !== 'Compléments' && f.id !== 'f_omega3' && f.id !== 'f_whey') {
        const key = getFoodGenericKey(f);
        if (key && canonicalSeen.has(key)) {
          // A Ciqual standard generic already exists for this staple, do not create duplicate
          continue;
        }
        genericMap.set(f.id, f);
        if (key) canonicalSeen.set(key, f.id);
      }
    }
  }

  return Array.from(genericMap.values()).sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Derives a generic category key for any food (generic or brand).
 */
export function getFoodGenericKey(food: Food): string {
  if (food.genericKey) return food.genericKey;

  const n = normalize(`${food.name} ${food.searchName || ''}`);

  if (n.includes('skyr')) return 'skyr_nature';
  if (n.includes('fromage blanc')) return 'fromage_blanc';
  if (n.includes('yaourt grec')) return 'yaourt_grec';
  if (n.includes('dinde') && (n.includes('blanc') || n.includes('filet') || n.includes('tranche'))) return 'blanc_dinde';
  if (n.includes('poulet') && (n.includes('blanc') || n.includes('filet') || n.includes('escalope'))) return 'blanc_poulet';
  if (n.includes('steak hache') || n.includes('boeuf hache')) return 'steak_hache_5';
  if (n.includes('jambon') && (n.includes('blanc') || n.includes('cuit') || n.includes('porc'))) return 'jambon_blanc';
  if (n.includes('thon') && (n.includes('naturel') || n.includes('albacore') || n.includes('conserve'))) return 'thon_naturel';
  if (n.includes('saumon')) return 'saumon';
  if (n.includes('cabillaud')) return 'cabillaud';
  if (n.includes('crevette')) return 'crevettes';
  if (n.includes('oeuf') || n.includes('oeufs')) return 'oeufs';
  if (n.includes('tofu')) return 'tofu';
  if (n.includes('wrap') || n.includes('tortilla') || n.includes('fajita')) return 'wrap_ble';
  if (n.includes('pain') && n.includes('seigle')) return 'pain_seigle';
  if (n.includes('pain complet')) return 'pain_complet';
  if (n.includes('flocon') && n.includes('avoine')) return 'avoine';
  if (n.includes('galette') && n.includes('riz')) return 'galette_riz';
  if (n.includes('riz basmati')) return 'riz_basmati';
  if (n.includes('pates') && n.includes('complete')) return 'pates_completes';
  if (n.includes('patate douce')) return 'patate_douce';
  if (n.includes('pomme de terre')) return 'pomme_de_terre';
  if (n.includes('quinoa')) return 'quinoa';
  if (n.includes('lentille')) return 'lentilles';
  if (n.includes('pois chiche')) return 'pois_chiches';
  if (n.includes('avocat')) return 'avocat';
  if (n.includes('mache')) return 'mache';
  if (n.includes('roquette')) return 'roquette';
  if (n.includes('tomate cerise') || (n.includes('tomate') && n.includes('cerise'))) return 'tomates_cerises';
  if (n.includes('concombre')) return 'concombre';
  if (n.includes('brocoli')) return 'brocoli';
  if (n.includes('mais') && (n.includes('grain') || n.includes('doux'))) return 'mais';
  if (n.includes('banane')) return 'banane';
  if (n.includes('fruit rouge') || n.includes('fruits rouges')) return 'fruits_rouges';
  if (n.includes('pomme') && !n.includes('pomme de terre')) return 'pomme';
  if (n.includes('cacahuete') || n.includes('peanut')) return 'beurre_cacahuetes';
  if (n.includes('amande') && !n.includes('boisson') && !n.includes('lait')) return 'amandes';
  if (n.includes('chia')) return 'chia';
  if (n.includes('huile d olive') || n.includes('huile olive')) return 'huile_olive';
  if (n.includes('bjorg') || (n.includes('amande') && (n.includes('boisson') || n.includes('lait')))) return 'amande_boisson';
  if (n.includes('soja') && (n.includes('boisson') || n.includes('lait'))) return 'soja_boisson';
  if (n.includes('sauce tomate') || n.includes('coulis')) return 'sauce_tomate';
  if (n.includes('moutarde')) return 'moutarde';

  return '';
}

/**
 * Finds commercial/branded alternative products corresponding to a generic food.
 * Filters by preferred shops first if selected.
 */
export function getBrandAlternatives(
  genericFood: Food, 
  allFoods: Food[], 
  preferredShops: string[] = []
): {
  inPreferredShops: Food[];
  inOtherShops: Food[];
  allAlternatives: Food[];
} {
  const gKey = getFoodGenericKey(genericFood);
  const gNameNorm = normalize(genericFood.name);

  // Exclude generic foods themselves and supplements
  const candidates = allFoods.filter(f => {
    if (f.id === genericFood.id) return false;
    if (f.foodType === 'generic') return false;
    if (f.family === 'Compléments') return false;
    return true;
  });

  const matched: Food[] = [];

  for (const f of candidates) {
    let isMatch = false;

    // 1. Explicit genericFoodId link
    if (f.genericFoodId && f.genericFoodId === genericFood.id) {
      isMatch = true;
    }
    // 2. Generic key match
    else if (gKey && getFoodGenericKey(f) === gKey) {
      isMatch = true;
    }
    // 3. Fallback name proximity match within the same food family
    else if (f.family === genericFood.family) {
      const fNameNorm = normalize(f.name);
      if (gKey === 'blanc_dinde' && fNameNorm.includes('dinde')) isMatch = true;
      if (gKey === 'blanc_poulet' && fNameNorm.includes('poulet')) isMatch = true;
      if (gKey === 'thon_naturel' && fNameNorm.includes('thon')) isMatch = true;
      if (gKey === 'skyr_nature' && fNameNorm.includes('skyr')) isMatch = true;
      if (gKey === 'pain_seigle' && fNameNorm.includes('seigle')) isMatch = true;
      if (gKey === 'wrap_ble' && (fNameNorm.includes('wrap') || fNameNorm.includes('tortilla'))) isMatch = true;
      if (gKey === 'avoine' && fNameNorm.includes('avoine')) isMatch = true;
      if (gKey === 'beurre_cacahuetes' && (fNameNorm.includes('cacahuete') || fNameNorm.includes('peanut'))) isMatch = true;
    }

    if (isMatch) {
      matched.push(f);
    }
  }

  // Deduplicate by name & brand
  const uniqueMap = new Map<string, Food>();
  for (const m of matched) {
    const key = `${normalize(m.name)}_${normalize(m.brand || '')}_${normalize(m.shop || '')}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, m);
    }
  }
  const uniqueList = Array.from(uniqueMap.values());

  // Partition by preferred shops
  const cleanPreferredShops = preferredShops.filter(s => s !== 'Toutes les enseignes' && s !== 'Général');

  const inPreferredShops: Food[] = [];
  const inOtherShops: Food[] = [];

  for (const item of uniqueList) {
    const itemShop = item.shop || '';
    const matchesPreferred = cleanPreferredShops.some(shop => 
      itemShop.toLowerCase().includes(shop.toLowerCase())
    );

    if (matchesPreferred) {
      inPreferredShops.push(item);
    } else {
      inOtherShops.push(item);
    }
  }

  // Sort preferred shops items first, then by name
  inPreferredShops.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  inOtherShops.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  return {
    inPreferredShops,
    inOtherShops,
    allAlternatives: [...inPreferredShops, ...inOtherShops]
  };
}

/**
 * Finds the generic equivalent of a branded food if the user wants to revert.
 */
export function getGenericEquivalent(brandFood: Food, genericFoods: Food[]): Food | undefined {
  if (brandFood.foodType === 'generic') return brandFood;

  // 1. Explicit genericFoodId
  if (brandFood.genericFoodId) {
    const direct = genericFoods.find(g => g.id === brandFood.genericFoodId);
    if (direct) return direct;
  }

  // 2. By genericKey
  const key = getFoodGenericKey(brandFood);
  if (key) {
    const matched = genericFoods.find(g => g.genericKey === key || getFoodGenericKey(g) === key);
    if (matched) return matched;
  }

  // 3. Fallback: match by family and common tokens
  const n = normalize(brandFood.name);
  return genericFoods.find(g => {
    if (g.family !== brandFood.family) return false;
    const gn = normalize(g.name);
    return n.includes(gn) || gn.includes(n);
  });
}
