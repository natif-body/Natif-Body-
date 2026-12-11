const fs = require('fs');
let code = fs.readFileSync('src/data/defaultData.ts', 'utf8');

const newSupplements = `export const defaultSupplements: Supplement[] = [
  { id: 'sup_whey', name: 'Whey isolate Nutripure', dose: '30g', kcal: 112, protein: 28.2, carbs: 0.4, fat: 0.1, active: true },
  { id: 'sup_collagene_peptan', name: 'Peptides de collagène (Peptan) Nutripure', dose: '10g', kcal: 36, protein: 9, carbs: 0, fat: 0, active: true },
  { id: 'sup_collagene_marin', name: 'Collagène Marin Nutripure', dose: '10g', kcal: 36, protein: 9, carbs: 0, fat: 0, active: false },
  { id: 'sup_omega3', name: 'Oméga 3 Epax Nutripure', dose: '3 capsules', kcal: 27, active: true },
  { id: 'sup_magnesium', name: 'Magnésium Taurine B6 Nutripure', dose: '2 gélules', kcal: 0, active: true },
  { id: 'sup_multivitamines', name: 'Multivitamines Nutripure', dose: '2 gélules', kcal: 0, active: true },
  { id: 'sup_vit_d3_k2', name: 'Vitamine D3 K2 Nutripure', dose: '1 goutte', kcal: 0, active: true },
  { id: 'sup_creatine', name: 'Créatine Creapure Nutripure', dose: '3,4g', kcal: 0, active: true },
  { id: 'sup_bcaa', name: 'BCAA Nutripure', dose: '10g', kcal: 40, protein: 10, carbs: 0, fat: 0, active: false },
  { id: 'sup_eaa', name: 'EAA Nutripure', dose: '10g', kcal: 40, protein: 10, carbs: 0, fat: 0, active: false },
  { id: 'sup_ashwagandha', name: 'Ashwagandha KSM-66 Nutripure', dose: '2 gélules', kcal: 0, active: false },
  { id: 'sup_zmb', name: 'ZMB Nutripure', dose: '2 gélules', kcal: 0, active: false },
  { id: 'sup_preworkout', name: 'Pre-workout Nutripure', dose: '15g', kcal: 20, protein: 4, carbs: 1, fat: 0, active: false },
  { id: 'sup_pure_biotics', name: 'Pure Biotics Nutripure', dose: '1 gélule', kcal: 0, active: false },
  { id: 'sup_fenugrec', name: 'Fenugrec Nutripure', dose: '2 gélules', kcal: 0, active: false },
  { id: 'sup_glycine', name: 'Glycine Nutripure', dose: '5g', kcal: 20, protein: 5, carbs: 0, fat: 0, active: false },
  { id: 'sup_curcumine', name: 'Curcumine Nutripure', dose: '2 gélules', kcal: 0, active: false },
  { id: 'sup_active_articulations', name: 'Active Articulations Nutripure', dose: '3 gélules', kcal: 0, active: false },
  { id: 'sup_citrulline', name: 'Citrulline Nutripure', dose: '5g', kcal: 0, active: false },
  { id: 'sup_carnitine', name: 'L-Carnitine Nutripure', dose: '2 gélules', kcal: 0, active: false },
  { id: 'sup_glutamine', name: 'L-Glutamine Nutripure', dose: '5g', kcal: 20, protein: 5, carbs: 0, fat: 0, active: false },
  { id: 'sup_rhodiola', name: 'Rhodiola Rosea Nutripure', dose: '2 gélules', kcal: 0, active: false }
];`;

const oldRegex = /export const defaultSupplements: Supplement\[\] = \[[\s\S]*?\];/;
code = code.replace(oldRegex, newSupplements);
fs.writeFileSync('src/data/defaultData.ts', code);
