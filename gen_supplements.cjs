const fs = require('fs');

const baseSupplements = [
  // Protéines en poudre (Whey, Végétale, Collagène, etc)
  { name: 'Whey isolate Nutripure (Chocolat)', dose: '30g', kcal: 112, protein: 27.5, carbs: 0.5, fat: 0.2 },
  { name: 'Whey isolate Nutripure (Vanille)', dose: '30g', kcal: 112, protein: 28.2, carbs: 0.4, fat: 0.1 },
  { name: 'Whey isolate Nutripure (Fraise)', dose: '30g', kcal: 112, protein: 28, carbs: 0.4, fat: 0.1 },
  { name: 'Whey isolate Nutripure (Neutre)', dose: '30g', kcal: 114, protein: 28.5, carbs: 0, fat: 0 },
  { name: 'Whey isolate Nutripure (Caramel)', dose: '30g', kcal: 113, protein: 27.8, carbs: 0.5, fat: 0.1 },
  { name: 'Whey isolate Nutripure (Café Frappé)', dose: '30g', kcal: 112, protein: 27.5, carbs: 0.5, fat: 0.1 },
  { name: 'Whey Native Nutripure (Neutre)', dose: '30g', kcal: 115, protein: 25, carbs: 2, fat: 0.8 },
  { name: 'Whey Native Nutripure (Chocolat)', dose: '30g', kcal: 115, protein: 24, carbs: 2.5, fat: 0.9 },
  { name: 'Whey Native Nutripure (Vanille)', dose: '30g', kcal: 115, protein: 24.5, carbs: 2.2, fat: 0.8 },
  { name: 'Protéine Végétale Nutripure (Chocolat)', dose: '30g', kcal: 110, protein: 23, carbs: 1.5, fat: 1.3 },
  { name: 'Protéine Végétale Nutripure (Vanille)', dose: '30g', kcal: 110, protein: 23.5, carbs: 1.2, fat: 1.2 },
  { name: 'Protéine de Pois Nutripure', dose: '30g', kcal: 118, protein: 24, carbs: 0.5, fat: 2.5 },
  { name: 'Protéine de Riz Nutripure', dose: '30g', kcal: 115, protein: 23.5, carbs: 0.5, fat: 1.5 },
  { name: 'Peptides de collagène (Peptan) Nutripure', dose: '10g', kcal: 36, protein: 9, carbs: 0, fat: 0 },
  { name: 'Collagène Marin Nutripure', dose: '10g', kcal: 36, protein: 9, carbs: 0, fat: 0 },
  { name: 'Collagène Type II Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Caséine Micellaire Nutripure (Chocolat)', dose: '30g', kcal: 105, protein: 24, carbs: 1.5, fat: 0.5 },
  { name: 'Caséine Micellaire Nutripure (Vanille)', dose: '30g', kcal: 105, protein: 24.5, carbs: 1.2, fat: 0.5 },
  { name: 'Clear Whey Nutripure (Pêche)', dose: '25g', kcal: 85, protein: 20, carbs: 0.5, fat: 0 },
  { name: 'Clear Whey Nutripure (Fraise)', dose: '25g', kcal: 85, protein: 20, carbs: 0.5, fat: 0 },
  { name: 'Protéine de Boeuf Nutripure', dose: '30g', kcal: 115, protein: 27, carbs: 0, fat: 0.5 },

  // Acides aminés & Intra-workout
  { name: 'BCAA 2:1:1 Nutripure (Neutre)', dose: '10g', kcal: 40, protein: 10, carbs: 0, fat: 0 },
  { name: 'BCAA 2:1:1 Nutripure (Fraise)', dose: '10g', kcal: 40, protein: 10, carbs: 0, fat: 0 },
  { name: 'BCAA 4:1:1 Nutripure', dose: '10g', kcal: 40, protein: 10, carbs: 0, fat: 0 },
  { name: 'EAA Nutripure (Fraise)', dose: '10g', kcal: 40, protein: 10, carbs: 0, fat: 0 },
  { name: 'EAA Nutripure (Citron)', dose: '10g', kcal: 40, protein: 10, carbs: 0, fat: 0 },
  { name: 'PeptoPro Nutripure', dose: '15g', kcal: 54, protein: 12, carbs: 0, fat: 0 },
  { name: 'L-Glutamine Nutripure', dose: '5g', kcal: 20, protein: 5, carbs: 0, fat: 0 },
  { name: 'L-Citrulline Nutripure', dose: '5g', kcal: 0 },
  { name: 'Arginine AAKG Nutripure', dose: '3g', kcal: 0 },
  { name: 'Beta-Alanine Nutripure', dose: '3g', kcal: 0 },
  { name: 'Taurine Nutripure', dose: '2g', kcal: 0 },
  { name: 'Tyrosine Nutripure', dose: '2g', kcal: 0 },
  { name: 'HMB Nutripure', dose: '3g', kcal: 0 },

  // Glucides & Energie
  { name: 'Maltodextrine Nutripure', dose: '40g', kcal: 152, protein: 0, carbs: 38, fat: 0 },
  { name: 'Dextrose Nutripure', dose: '40g', kcal: 148, protein: 0, carbs: 37, fat: 0 },
  { name: 'Waxy Maize Nutripure', dose: '40g', kcal: 152, protein: 0, carbs: 38, fat: 0 },
  { name: 'Palatinose Nutripure', dose: '40g', kcal: 150, protein: 0, carbs: 38, fat: 0 },
  { name: 'Cluster Dextrin Nutripure', dose: '40g', kcal: 152, protein: 0, carbs: 38, fat: 0 },
  { name: "Farine de Patate Douce Nutripure", dose: '50g', kcal: 180, protein: 2, carbs: 40, fat: 0.5 },
  { name: "Poudre d'Avoine Nutripure", dose: '50g', kcal: 190, protein: 6, carbs: 30, fat: 4 },
  { name: 'Pre-workout PURE WORKOUT Nutripure', dose: '15g', kcal: 20, protein: 4, carbs: 1, fat: 0 },
  { name: 'Pre-workout sans caféine Nutripure', dose: '15g', kcal: 20, protein: 4, carbs: 1, fat: 0 },
  
  // Vitamines, Minéraux & Oméga 3
  { name: 'Multivitamines Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Oméga 3 Epax Nutripure', dose: '3 capsules', kcal: 27, fat: 3 },
  { name: 'Magnésium Taurine B6 Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Vitamine D3 K2 Nutripure', dose: '1 goutte', kcal: 0 },
  { name: 'Vitamine C Liposomale Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Zinc Picolinate Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'ZMB Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Fer Bisglycinate Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Calcium Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Potassium Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Selenium Nutripure', dose: '1 gélule', kcal: 0 },

  // Santé, Articulations & Bien-être
  { name: 'Créatine Creapure Nutripure', dose: '3,4g', kcal: 0 },
  { name: 'Glycine Nutripure', dose: '5g', kcal: 20, protein: 5, carbs: 0, fat: 0 },
  { name: 'Ashwagandha KSM-66 Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Curcumine Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Active Articulations Nutripure', dose: '3 gélules', kcal: 0 },
  { name: 'Pure Biotics Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Pure Digestion Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Fenugrec Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Rhodiola Rosea Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'L-Carnitine Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Maca Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Tribulus Terrestris Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Ginseng Panax Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Spiruline Nutripure', dose: '4 comprimés', kcal: 5, protein: 1 },
  { name: 'Chlorella Nutripure', dose: '4 comprimés', kcal: 5, protein: 1 },
  { name: 'Ginkgo Biloba Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Acide Hyaluronique Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Mélatonine Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Valériane Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Passiflore Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Chardon Marie (Foie) Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Boswellia Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'MSM Nutripure', dose: '3g', kcal: 0 },
  { name: 'Glucosamine Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Chondroïtine Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Quercétine Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Astaxanthine Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Coenzyme Q10 Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Berbérine Nutripure', dose: '2 gélules', kcal: 0 },
  { name: 'Levure de Riz Rouge Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Biotine (Vitamine B8) Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Acide Folique (B9) Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Vitamines B Complexe Nutripure', dose: '1 gélule', kcal: 0 },
  
  // Barres & Snacks (Souvent assimilés à des compléments protéinés)
  { name: 'Barre Protéinée Nutripure (Cacahuète)', dose: '60g', kcal: 220, protein: 20, carbs: 15, fat: 9 },
  { name: 'Barre Protéinée Nutripure (Chocolat)', dose: '60g', kcal: 215, protein: 20, carbs: 16, fat: 8 },
  { name: "Pâte à Tartiner Protéinée Nutripure", dose: '15g', kcal: 80, protein: 3, carbs: 5, fat: 6 },
  { name: 'Beurre de Cacahuète Nutripure', dose: '15g', kcal: 90, protein: 4, carbs: 2, fat: 7.5 },
  { name: "Purée d'Amande Nutripure", dose: '15g', kcal: 95, protein: 3.5, carbs: 1, fat: 8.5 },
  
  // Thés & Infusions
  { name: 'Thé Vert Matcha Nutripure', dose: '2g', kcal: 0 },
  { name: 'Infusion Détox Nutripure', dose: '1 sachet', kcal: 0 },
  
  // Nouveautés / Autres
  { name: 'Electrolytes Nutripure (Citron)', dose: '5g', kcal: 0 },
  { name: 'Electrolytes Nutripure (Fruits rouges)', dose: '5g', kcal: 0 },
  { name: 'Gainer Nutripure (Chocolat)', dose: '100g', kcal: 380, protein: 30, carbs: 55, fat: 4 },
  { name: 'Gainer Nutripure (Vanille)', dose: '100g', kcal: 380, protein: 30, carbs: 55, fat: 4 },
  { name: 'Pure Brûleur Nutripure (Fat burner)', dose: '3 gélules', kcal: 0 },
  { name: 'Drainer Nutripure', dose: '20ml', kcal: 5 },
  { name: 'Collagen + Vit C Nutripure', dose: '10g', kcal: 36, protein: 9, carbs: 0, fat: 0 },
  { name: 'Collagène Végétalien Nutripure', dose: '10g', kcal: 35, protein: 0, carbs: 8, fat: 0 },
  { name: 'Huile de Krill Nutripure', dose: '2 capsules', kcal: 10, fat: 1 },
  { name: 'Vitamine E Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Probiotiques Flore Intime Nutripure', dose: '1 gélule', kcal: 0 },
  { name: 'Millepertuis Nutripure', dose: '2 gélules', kcal: 0 }
];

let finalArray = [];
for (let i = 0; i < baseSupplements.length; i++) {
  let sup = baseSupplements[i];
  // Format to standard object
  let obj = {
    id: 'sup_' + i,
    name: sup.name,
    dose: sup.dose,
    kcal: sup.kcal,
    active: i < 5 // make first 5 active by default
  };
  if (sup.protein !== undefined) obj.protein = sup.protein;
  if (sup.carbs !== undefined) obj.carbs = sup.carbs;
  if (sup.fat !== undefined) obj.fat = sup.fat;
  
  finalArray.push(obj);
}

const jsString = 'export const defaultSupplements: Supplement[] = [\n' + finalArray.map(s => '  ' + JSON.stringify(s).replace(/"([^"]+)":/g, '$1:')).join(',\n') + '\n];';

let code = fs.readFileSync('src/data/defaultData.ts', 'utf8');
const oldRegex = /export const defaultSupplements: Supplement\[\] = \[[\s\S]*?\];/;
code = code.replace(oldRegex, jsString);
fs.writeFileSync('src/data/defaultData.ts', code);
console.log("Supplements count:", finalArray.length);
