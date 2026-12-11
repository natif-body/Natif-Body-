with open('src/lib/measurements.ts', 'w') as f:
    f.write("""export function getVisualMeasure(foodName: string, amount: number, unit: string): string | null {
  if (!amount || amount <= 0) return null;
  const name = foodName.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const formatPrecise = (reference: number, singular: string, plural: string) => {
    // Calculate exact ratio and round to 2 decimal places to avoid floating point errors
    const num = Math.round((amount / reference) * 100) / 100;
    // In French, plural applies only to values >= 2
    return `${num} ${num < 2 ? singular : plural}`;
  };

  // Liquids (Bjorg, lait, boisson) MUST be evaluated before nuts to catch things like "Bjorg amande noisette"
  if (name.includes('lait') || name.includes('boisson') || name.includes('bjorg')) {
    return formatPrecise(250, 'grand verre', 'grands verres');
  }

  if (name.includes('huile')) {
    return formatPrecise(15, 'c. à soupe', 'c. à soupe');
  }

  if (name.includes('banane')) {
    return formatPrecise(120, 'banane', 'bananes');
  }

  if (name.includes('oeuf') || name.includes('œuf')) {
    return formatPrecise(50, 'oeuf', 'oeufs');
  }

  if (name.includes('beurre') || name.includes('puree')) {
    return formatPrecise(20, 'c. à soupe', 'c. à soupe');
  }

  if (name.includes('amande') || name.includes('noix') || name.includes('noisette') || name.includes('cacahuete')) {
    return formatPrecise(30, 'poignée', 'poignées');
  }

  if (name.includes('avoine')) {
    if (amount >= 40) {
      return formatPrecise(50, 'bol', 'bols'); // 50g = ~1 bol
    }
    return formatPrecise(10, 'c. à soupe bombée', 'c. à soupe bombées');
  }

  if (name.includes('skyr') || name.includes('fromage blanc') || name.includes('yaourt') || name.includes('petit suisse')) {
    if (amount >= 400 && amount <= 500) {
      // Still show exact portion of a 500g pot if it's very large
      return formatPrecise(500, 'grand pot', 'grands pots');
    }
    if (amount >= 100) {
      return formatPrecise(150, 'bol', 'bols');
    }
    return formatPrecise(20, 'c. à soupe', 'c. à soupe');
  }

  if (name.includes('pain') || name.includes('baguette') || name.includes('mie') || name.includes('seigle')) {
    return formatPrecise(30, 'tranche', 'tranches');
  }

  if ((name.includes('riz') || name.includes('pate') || name.includes('pâte')) && amount < 150) {
     if (amount >= 50) return formatPrecise(60, 'verre', 'verres');
     return formatPrecise(20, 'c. à soupe', 'c. à soupe');
  }

  if (name.includes('pomme') || name.includes('poire') || name.includes('peche') || name.includes('pêche')) {
    return formatPrecise(150, 'fruit', 'fruits');
  }
  
  if (name.includes('fruits rouges') || name.includes('framboise') || name.includes('myrtille')) {
    return formatPrecise(50, 'poignée', 'poignées');
  }

  if (name.includes('avocat')) {
    return formatPrecise(150, 'avocat', 'avocats');
  }

  if (name.includes('miel') || name.includes('sirop') || name.includes('sucre') || name.includes('confiture')) {
    return formatPrecise(20, 'c. à soupe', 'c. à soupe');
  }

  if (name.includes('whey') || name.includes('proteine') || name.includes('protéine')) {
    return formatPrecise(30, 'scoop', 'scoops');
  }
  
  if (name.includes('soupe') || name.includes('veloute') || name.includes('bouillon')) {
    return formatPrecise(300, 'bol', 'bols');
  }

  return null;
}
""")
