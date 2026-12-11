import { Food } from '../types';

export function isFoodExcluded(food: Food, exclusions: string[], dislikedFoods: string[] = []): { excluded: boolean, reason?: string } {
  if (!exclusions && !dislikedFoods) return { excluded: false };

  // Helper check
  const hasExc = (id: string) => exclusions?.includes(id);

  const family = (food.family || '').toLowerCase();
  const name = (food.name || '').toLowerCase();
  const text = `${name} ${(food.searchName || '').toLowerCase()}`;

  const isMeat =
    family.includes('viande') ||
    family.includes('charcuterie') ||
    text.includes('poulet') ||
    text.includes('dinde') ||
    text.includes('boeuf') ||
    text.includes('bœuf') ||
    text.includes('steak') ||
    text.includes('porc') ||
    text.includes('jambon');

  const isFish =
    family.includes('poisson') ||
    family.includes('fruits de mer') ||
    text.includes('thon') ||
    text.includes('saumon') ||
    text.includes('cabillaud') ||
    text.includes('colin') ||
    text.includes('crevette');

  const isEgg =
    family.includes('œuf') ||
    family.includes('oeuf') ||
    text.includes('oeuf') ||
    text.includes('œuf');

  const isPlantAlt =
    text.includes('amande') ||
    text.includes('soja') ||
    text.includes('coco') ||
    text.includes('végétal') ||
    text.includes('sans lactose');

  const isDairy =
    !isPlantAlt &&
    (family.includes('produits laitiers') ||
      family.includes('skyr') ||
      family.includes('fromage') ||
      text.includes('lait') ||
      text.includes('fromage') ||
      text.includes('beurre') ||
      text.includes('whey') ||
      text.includes('yaourt') ||
      text.includes('skyr') ||
      text.includes('mozzarella') ||
      text.includes('emmental') ||
      text.includes('crème'));

  // Allergies / intolerances / exclusions check
  if (hasExc('sans_viande')) {
    if (isMeat) {
      return { excluded: true, reason: 'Contient de la viande' };
    }
  }

  if (hasExc('sans_poisson')) {
    if (isFish) {
      return { excluded: true, reason: 'Contient du poisson ou fruits de mer' };
    }
  }

  if (hasExc('sans_oeufs')) {
    if (isEgg) {
      return { excluded: true, reason: "Contient de l'œuf" };
    }
  }

  if (hasExc('sans_lactose')) {
    if (isDairy && !text.includes('beurre de cacahuète') && !text.includes('beurre de cacahuete')) {
      return { excluded: true, reason: 'Contient du lactose' };
    }
  }

  if (hasExc('sans_gluten')) {
    const isGlutenFreeAlt =
      text.includes('sans gluten') ||
      text.includes('galettes de riz') ||
      text.includes('riz') ||
      text.includes('quinoa') ||
      text.includes('patate') ||
      text.includes('pomme de terre');
    if (
      !isGlutenFreeAlt &&
      (text.includes('blé') ||
        text.includes('ble') ||
        text.includes('pâte') ||
        text.includes('pate') ||
        text.includes('pain') ||
        text.includes('seigle') ||
        text.includes('wrap') ||
        text.includes('avoine'))
    ) {
      return { excluded: true, reason: 'Contient du gluten' };
    }
  }

  if (hasExc('vegetarien')) {
    if (isMeat || isFish) {
      return { excluded: true, reason: 'Incompatible avec le régime végétarien' };
    }
  }

  if (hasExc('vegan')) {
    if (isMeat || isFish || isEgg || (isDairy && !text.includes('beurre de cacahuète') && !text.includes('beurre de cacahuete')) || text.includes('miel') || text.includes('whey')) {
      return { excluded: true, reason: 'Incompatible avec le régime végétalien' };
    }
  }

  return { excluded: false };
}
