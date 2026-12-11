export function getVisualMeasure(
  foodName: string,
  amount: number,
  unit: string,
  foodFamily?: string
): string | null {
  if (!amount || amount <= 0) return null;

  const normalize = (s: string) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const name = normalize(foodName || '');
  const family = normalize(foodFamily || '');

  const formatNum = (val: number) => {
    const rounded = val < 0.2 ? Math.round(val * 100) / 100 : Math.round(val * 10) / 10;
    return String(rounded).replace('.', ',');
  };

  const formatMeasure = (reference: number, singular: string, plural: string) => {
    const raw = amount / reference;
    const rounded = raw < 0.2 ? Math.round(raw * 100) / 100 : Math.round(raw * 10) / 10;
    const displayNum = rounded <= 0 ? '0,1' : formatNum(raw);
    const label = rounded < 2 ? singular : plural;
    return `≈ ${displayNum} ${label}`;
  };

  // 0. Portions explicites
  if (unit === 'portion') {
    return formatMeasure(1, 'portion', 'portions');
  }

  // 1. Gaspacho, soupes, veloutés, bouillons (aucun terme vague comme "bol")
  if (name.includes('gaspacho')) {
    if (amount < 45) {
      return formatMeasure(15, 'c. à soupe (15 ml)', 'c. à soupe (15 ml)');
    }
    return formatMeasure(200, 'verre standard (200 ml)', 'verres standard (200 ml)');
  }
  if (name.includes('soupe') || name.includes('veloute') || name.includes('bouillon')) {
    return formatMeasure(125, 'louche standard (125 ml)', 'louches standard (125 ml)');
  }

  // 1b. Galettes & Compotes (évaluer AVANT "bjorg", "riz" et "sucre" !)
  if (name.includes('galette de riz') || name.includes('galettes de riz') || name.includes('galette de mais')) {
    return formatMeasure(9, 'galette (9 g)', 'galettes (9 g)');
  }
  if (name.includes('compote')) {
    return formatMeasure(100, 'pot / gourde (100 g)', 'pots / gourdes (100 g)');
  }

  // 2. Boissons végétales / laits (évaluer avant oléagineux pour "boisson amande"; éviter "yoplait" et "pain au lait")
  if (
    (/\blait\b/.test(name) && !name.includes('pain')) ||
    name.includes('boisson') ||
    (name.includes('bjorg') && !name.includes('galette')) ||
    family.includes('boissons')
  ) {
    if (amount < 60) {
      return formatMeasure(15, 'c. à soupe (15 ml)', 'c. à soupe (15 ml)');
    }
    return formatMeasure(200, 'verre standard (200 ml)', 'verres standard (200 ml)');
  }

  // 3. Huiles et matières grasses liquides
  if (name.includes('huile') && !name.includes('a l\'huile') && !name.includes('à l\'huile')) {
    if (amount < 10) {
      return formatMeasure(5, 'c. à café (5 g)', 'c. à café (5 g)');
    }
    return formatMeasure(10, 'c. à soupe (10 g)', 'c. à soupe (10 g)');
  }

  // 4. Œufs (distinguer blanc d'œuf vs œuf entier)
  if (name.includes('blanc d\'oeuf') || name.includes('blanc doeuf') || name.includes('blanc d\'œuf')) {
    return formatMeasure(33, 'blanc d\'œuf (33 g)', 'blancs d\'œuf (33 g)');
  }
  if (name.includes('oeuf') || name.includes('œuf') || family.includes('oeuf')) {
    return formatMeasure(50, 'œuf moyen (50 g)', 'œufs moyens (50 g)');
  }

  // 5. Poudres protéinées / compléments
  if (name.includes('gainer')) {
    return formatMeasure(50, 'dosette / scoop (50 g)', 'dosettes / scoops (50 g)');
  }
  if (
    name.includes('whey') ||
    name.includes('caseine') ||
    name.includes('proteine vegan') ||
    name.includes('clear whey') ||
    name.includes('maltodextrine')
  ) {
    return formatMeasure(30, 'dosette / scoop (30 g)', 'dosettes / scoops (30 g)');
  }

  // 6. Beurres d'oléagineux, purées, pâtes à tartiner, sauces, condiments
  if (
    name.includes('beurre de cacahuete') ||
    name.includes('puree d\'amande') ||
    name.includes('puree de noisette') ||
    name.includes('puree de cajou') ||
    name.includes('pate a tartiner')
  ) {
    if (amount < 12) {
      return formatMeasure(6, 'c. à café (6 g)', 'c. à café (6 g)');
    }
    return formatMeasure(20, 'c. à soupe (20 g)', 'c. à soupe (20 g)');
  }
  if (name.includes('moutarde') || name.includes('sauce soja') || name.includes('creme balsamique')) {
    if (amount < 15) {
      return formatMeasure(5, 'c. à café (5 g)', 'c. à café (5 g)');
    }
    return formatMeasure(15, 'c. à soupe (15 g)', 'c. à soupe (15 g)');
  }
  if (
    name.includes('coulis') ||
    name.includes('puree de tomates') ||
    name.includes('sauce tomate')
  ) {
    if (amount >= 90) {
      return formatMeasure(100, 'louche (100 g)', 'louches (100 g)');
    }
    return formatMeasure(25, 'c. à soupe (25 g)', 'c. à soupe (25 g)');
  }
  if (
    name.includes('miel') ||
    name.includes('sirop') ||
    (/\bsucre\b/.test(name) && !name.includes('sans sucre')) ||
    name.includes('confiture') ||
    name.includes('mayonnaise') ||
    name.includes('ketchup') ||
    name.includes('pesto')
  ) {
    if (amount < 12) {
      return formatMeasure(5, 'c. à café (5 g)', 'c. à café (5 g)');
    }
    return formatMeasure(15, 'c. à soupe (15 g)', 'c. à soupe (15 g)');
  }

  // 7. Oléagineux & graines
  if (name.includes('chia') || name.includes('lin') || name.includes('sesame')) {
    if (amount < 10) {
      return formatMeasure(5, 'c. à café (5 g)', 'c. à café (5 g)');
    }
    return formatMeasure(12, 'c. à soupe (12 g)', 'c. à soupe (12 g)');
  }
  if (
    name.includes('amande') ||
    name.includes('noix') ||
    name.includes('noisette') ||
    name.includes('cacahuete') ||
    name.includes('cajou') ||
    family.includes('oleagineux')
  ) {
    return formatMeasure(30, 'poignée fermée (30 g)', 'poignées fermées (30 g)');
  }

  // 8. Galettes, wraps, pains, biscottes (évaluer galettes de riz AVANT riz !)
  if (name.includes('galette de riz') || name.includes('galettes de riz') || name.includes('galette de mais')) {
    return formatMeasure(9, 'galette (9 g)', 'galettes (9 g)');
  }
  if (name.includes('wrap') || name.includes('tortilla')) {
    return formatMeasure(60, 'wrap standard (60 g)', 'wraps standard (60 g)');
  }
  if (name.includes('biscotte') || name.includes('suedois') || name.includes('pain grille')) {
    return formatMeasure(10, 'biscotte (10 g)', 'biscottes (10 g)');
  }
  if (name.includes('burger') || name.includes('bun')) {
    return formatMeasure(55, 'pain burger (55 g)', 'pains burger (55 g)');
  }
  if (
    name.includes('pain') ||
    name.includes('baguette') ||
    name.includes('seigle') ||
    name.includes('brioche') ||
    family.includes('pain')
  ) {
    return formatMeasure(30, 'tranche standard (30 g)', 'tranches standard (30 g)');
  }

  // 9. Flocons d'avoine & céréales petit-déjeuner (plus de "bol" imprécis)
  if (name.includes('avoine') || name.includes('muesli') || family.includes('cereales du petit-dejeuner')) {
    return formatMeasure(10, 'c. à soupe rase (10 g)', 'c. à soupe rases (10 g)');
  }

  // 10. Produits laitiers & alternatives soja (pots standard 125g / grand pot 500g / c. à soupe 25g)
  if (
    name.includes('skyr') ||
    name.includes('fromage blanc') ||
    name.includes('yaourt') ||
    name.includes('petit suisse') ||
    name.includes('petits-suisses') ||
    name.includes('specialite soja')
  ) {
    if (amount >= 350) {
      return formatMeasure(500, 'grand pot (500 g)', 'grands pots (500 g)');
    }
    if (amount >= 75) {
      return formatMeasure(125, 'pot standard (125 g)', 'pots standard (125 g)');
    }
    return formatMeasure(25, 'c. à soupe bombée (25 g)', 'c. à soupe bombées (25 g)');
  }

  // 11. Fromages
  if (name.includes('mozzarella')) {
    return formatMeasure(125, 'boule standard (125 g)', 'boules standard (125 g)');
  }
  if (name.includes('emmental') || name.includes('rape') || family.includes('fromage')) {
    return formatMeasure(30, 'petite poignée (30 g)', 'petites poignées (30 g)');
  }

  // 12. Viandes, volailles, charcuteries, poissons, protéines végétales
  if (
    name.includes('en tranches') ||
    name.includes('(tranches)') ||
    name.includes('tranches') ||
    name.includes('jambon')
  ) {
    return formatMeasure(40, 'tranche standard (40 g)', 'tranches standard (40 g)');
  }
  if (name.includes('steak hache') || name.includes('steak')) {
    return formatMeasure(100, 'steak standard (100 g)', 'steaks standard (100 g)');
  }
  if (
    name.includes('blanc de dinde') ||
    name.includes('blanc de poulet') ||
    name.includes('aiguillettes') ||
    name.includes('escalope') ||
    name.includes('filet mignon')
  ) {
    const ref = name.includes('cru') ? 150 : 125;
    return formatMeasure(ref, `filet moyen (${ref} g)`, `filets moyens (${ref} g)`);
  }
  if (name.includes('thon')) {
    return formatMeasure(110, 'petite boîte égouttée (110 g)', 'petites boîtes égouttées (110 g)');
  }
  if (name.includes('sardine') || name.includes('maquereau')) {
    return formatMeasure(115, 'boîte standard (115 g)', 'boîtes standard (115 g)');
  }
  if (
    name.includes('saumon') ||
    name.includes('cabillaud') ||
    name.includes('colin') ||
    name.includes('merlu')
  ) {
    return formatMeasure(125, 'pavé / filet standard (125 g)', 'pavés / filets standard (125 g)');
  }
  if (name.includes('crevette')) {
    return formatMeasure(10, 'crevette moyenne (10 g)', 'crevettes moyennes (10 g)');
  }
  if (name.includes('tofu')) {
    return formatMeasure(100, 'demi-bloc / portion (100 g)', 'demi-blocs / portions (100 g)');
  }
  if (
    family.includes('viande') ||
    family.includes('poisson') ||
    family.includes('fruits de mer') ||
    family.includes('proteines vegetales') ||
    family.includes('charcuterie')
  ) {
    return formatMeasure(100, 'paume de main (100 g)', 'paumes de main (100 g)');
  }

  // 13. Féculents : Riz, Pâtes, Quinoa, Boulgour, Semoule, Lentilles, Pois chiches (TOUJOURS indiqué, même >= 150g !)
  if (
    name.includes('riz') ||
    name.includes('pate') ||
    name.includes('spaghetti') ||
    name.includes('penne') ||
    name.includes('coquillette') ||
    name.includes('quinoa') ||
    name.includes('boulgour') ||
    name.includes('semoule') ||
    name.includes('lentille') ||
    name.includes('pois chiche') ||
    family.includes('riz') ||
    family.includes('pate') ||
    family.includes('legumineuse') ||
    family.includes('feculent')
  ) {
    const isDry = name.includes('cru') || name.includes('sec');
    if (isDry) {
      if (amount < 60) {
        return formatMeasure(20, 'c. à soupe (20 g cru)', 'c. à soupe (20 g cru)');
      }
      return formatMeasure(100, 'petit verre / tasse (100 g cru)', 'petits verres / tasses (100 g cru)');
    }
    if (amount < 100) {
      return formatMeasure(25, 'c. à soupe bombée (25 g)', 'c. à soupe bombées (25 g)');
    }
    return formatMeasure(150, 'poing fermé (150 g)', 'poings fermés (150 g)');
  }

  if (name.includes('patate douce')) {
    return formatMeasure(200, 'patate douce moyenne (200 g)', 'patates douces moyennes (200 g)');
  }
  if (name.includes('pomme de terre')) {
    return formatMeasure(150, 'pomme de terre moyenne (150 g)', 'pommes de terre moyennes (150 g)');
  }

  // 14. Légumes & crudités
  if (name.includes('avocat')) {
    return formatMeasure(150, 'avocat moyen (150 g)', 'avocats moyens (150 g)');
  }
  if (name.includes('tomates cerises') || name.includes('tomate cerise')) {
    return formatMeasure(15, 'tomate cerise (15 g)', 'tomates cerises (15 g)');
  }
  if (name.includes('concombre')) {
    return formatMeasure(300, 'concombre moyen (300 g)', 'concombres moyens (300 g)');
  }
  if (name.includes('courgette')) {
    return formatMeasure(200, 'courgette moyenne (200 g)', 'courgettes moyennes (200 g)');
  }
  if (
    name.includes('mache') ||
    name.includes('roquette') ||
    name.includes('salade') ||
    name.includes('epinard')
  ) {
    return formatMeasure(40, 'grande poignée (40 g)', 'grandes poignées (40 g)');
  }
  if (name.includes('mais doux') || name.includes('maïs')) {
    return formatMeasure(20, 'c. à soupe bombée (20 g)', 'c. à soupe bombées (20 g)');
  }
  if (
    name.includes('brocoli') ||
    name.includes('haricot') ||
    name.includes('champignon') ||
    name.includes('tomate') ||
    family.includes('legume')
  ) {
    return formatMeasure(100, 'poing fermé (100 g)', 'poings fermés (100 g)');
  }

  // 15. Desserts & Fruits
  if (name.includes('compote')) {
    return formatMeasure(100, 'pot / gourde (100 g)', 'pots / gourdes (100 g)');
  }
  if (name.includes('chocolat')) {
    return formatMeasure(10, 'carré standard (10 g)', 'carrés standard (10 g)');
  }
  if (name.includes('banane')) {
    return formatMeasure(120, 'banane moyenne (120 g)', 'bananes moyennes (120 g)');
  }
  if (
    name.includes('fruits rouges') ||
    name.includes('framboise') ||
    name.includes('myrtille') ||
    name.includes('fraise') ||
    name.includes('cerise') ||
    name.includes('cassis')
  ) {
    return formatMeasure(50, 'poignée (50 g)', 'poignées (50 g)');
  }
  if (
    name.includes('pomme') ||
    name.includes('poire') ||
    name.includes('peche') ||
    name.includes('orange') ||
    family.includes('fruit')
  ) {
    return formatMeasure(150, 'fruit moyen (150 g)', 'fruits moyens (150 g)');
  }

  // 16. Fallback universel : aucun aliment ne reste sans repère visuel !
  if (unit === '100ml' || unit === 'ml') {
    if (amount < 60) {
      return formatMeasure(15, 'c. à soupe (15 ml)', 'c. à soupe (15 ml)');
    }
    return formatMeasure(200, 'verre standard (200 ml)', 'verres standard (200 ml)');
  }

  if (amount < 30) {
    return formatMeasure(15, 'c. à soupe (15 g)', 'c. à soupe (15 g)');
  }
  if (amount < 100) {
    return formatMeasure(50, 'petite portion (50 g)', 'petites portions (50 g)');
  }
  return formatMeasure(100, 'portion standard (100 g)', 'portions standard (100 g)');
}
