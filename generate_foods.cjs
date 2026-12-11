const fs = require('fs');

const generateFoods = () => {
  const newFoods = [
    // BJORG Examples
    { id: "bjorg_amande", searchName: "boisson amande bjorg sans sucres", name: "Boisson Amande Sans Sucres Ajoutés", brand: "Bjorg", shop: "Carrefour, Auchan, Leclerc", family: "Boissons végétales", kcal: 24, protein: 0.8, carbs: 0.1, fat: 2.1, unit: "100ml", barcode: "3229820129482", reliability: "complet", labels: ["Bio", "Vegan", "Sans sucres ajoutés"] },
    { id: "bjorg_amande_vanille", searchName: "boisson amande vanille bjorg", name: "Boisson Amande Vanille", brand: "Bjorg", shop: "Carrefour, Auchan, Leclerc", family: "Boissons végétales", kcal: 38, protein: 0.4, carbs: 4.5, fat: 1.8, unit: "100ml", barcode: "3229820786518", reliability: "verifie", labels: ["Bio", "Vegan"] },
    { id: "bjorg_avoine", searchName: "boisson avoine bjorg", name: "Boisson Avoine", brand: "Bjorg", shop: "Monoprix, Intermarché", family: "Boissons végétales", kcal: 47, protein: 0.5, carbs: 7.9, fat: 1.3, unit: "100ml", reliability: "complet", labels: ["Bio", "Vegan"] },
    
    // FROMAGE BLANC Examples
    { id: "fb_yoplait_0", searchName: "fromage blanc 0 yoplait", name: "Fromage Blanc 0% Nature", brand: "Yoplait", shop: "Général", family: "Produits laitiers", kcal: 43, protein: 7.5, carbs: 4.1, sugar: 4.1, fat: 0, unit: "100g", barcode: "3023290008453", reliability: "verifie", nutriScore: "A" },
    { id: "fb_danone_0", searchName: "fromage blanc 0 danone", name: "Fromage Blanc 0% Nature", brand: "Danone", shop: "Général", family: "Produits laitiers", kcal: 45, protein: 7.6, carbs: 4.2, fat: 0, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "fb_carrefour_0", searchName: "fromage blanc 0 carrefour", name: "Fromage Blanc 0% Nature", brand: "Carrefour", shop: "Carrefour", family: "Produits laitiers", kcal: 42, protein: 7.4, carbs: 4.0, fat: 0, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "fb_repaire_0", searchName: "fromage blanc 0 marque repere leclerc", name: "Fromage Blanc 0% Nature Délisse", brand: "Marque Repère", shop: "E.Leclerc", family: "Produits laitiers", kcal: 44, protein: 7.3, carbs: 4.2, fat: 0, unit: "100g", reliability: "partiel", nutriScore: "A" },
    { id: "fb_yoplait_3", searchName: "fromage blanc 3 yoplait", name: "Fromage Blanc 3.2% Nature", brand: "Yoplait", shop: "Général", family: "Produits laitiers", kcal: 68, protein: 6.9, carbs: 3.8, fat: 3.2, saturatedFat: 2.1, unit: "100g", reliability: "verifie", nutriScore: "B" },
    { id: "skyr_siggis", searchName: "skyr siggis nature", name: "Skyr Nature", brand: "Siggi's", shop: "Général", family: "Produits laitiers", kcal: 62, protein: 11, carbs: 4, fat: 0, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "skyr_carrefour", searchName: "skyr carrefour", name: "Skyr Nature", brand: "Carrefour", shop: "Carrefour", family: "Produits laitiers", kcal: 60, protein: 10, carbs: 4, fat: 0, unit: "100g", reliability: "complet", nutriScore: "A" },

    // Viandes
    { id: "steak_leclerc_5", searchName: "steak hache 5 leclerc", name: "Steak haché pur boeuf 5% MG", brand: "Marque Repère", shop: "E.Leclerc", family: "Viande rouge", kcal: 125, protein: 21, carbs: 0, fat: 5, saturatedFat: 2.2, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "poulet_fleury", searchName: "blanc poulet fleury michon", name: "Blanc de Poulet", brand: "Fleury Michon", shop: "Général", family: "Viande blanche", kcal: 105, protein: 21, carbs: 0.5, fat: 1.5, unit: "100g", reliability: "complet" },

    // Compléments
    { id: "f_whey", searchName: "whey isolate nutripure", name: "Whey isolate", brand: "Nutripure", shop: "En ligne", family: "Compléments", kcal: 374, protein: 94, carbs: 1.2, fat: 0.4, unit: "100g", reliability: "verifie" },
    { id: "whey_myprotein", searchName: "whey isolate myprotein", name: "Impact Whey Isolate", brand: "MyProtein", shop: "En ligne", family: "Compléments", kcal: 373, protein: 90, carbs: 2.5, fat: 0.3, unit: "100g", reliability: "complet" },
    
    // Génériques (from original list)
    { id: "f_avoine", searchName: "flocons avoine", name: "Flocons d'avoine", foodType: "generic", family: "Féculents", kcal: 370, protein: 13, carbs: 60, fat: 7, unit: "100g", reliability: "verifie", labels: ["Vegan"] },
    { id: "f_riz_basmati", searchName: "riz basmati cru", name: "Riz basmati cru", foodType: "generic", family: "Féculents", kcal: 350, protein: 8, carbs: 78, fat: 1, unit: "100g", reliability: "verifie", labels: ["Vegan", "Sans gluten"] },
    { id: "f_poulet_cru", searchName: "blanc poulet cru", name: "Blanc de poulet cru", foodType: "generic", family: "Viande blanche", kcal: 110, protein: 23, carbs: 0, fat: 1.5, unit: "100g", reliability: "verifie" },
    { id: "f_brocoli", searchName: "brocoli", name: "Brocoli", foodType: "generic", family: "Légumes", kcal: 34, protein: 2.8, carbs: 4, fat: 0.4, unit: "100g", reliability: "verifie", labels: ["Vegan"] },
    { id: "f_amandes", searchName: "amandes", name: "Amandes", foodType: "generic", family: "Matières grasses", kcal: 600, protein: 21, carbs: 9, fat: 50, unit: "100g", reliability: "verifie", labels: ["Vegan"] },
    { id: "f_avocat", searchName: "avocat", name: "Avocat", foodType: "generic", family: "Matières grasses", kcal: 160, protein: 2, carbs: 9, fat: 15, unit: "100g", reliability: "verifie", labels: ["Vegan"] },
    { id: "f_huile_olive", searchName: "huile olive", name: "Huile d'olive", foodType: "generic", family: "Matières grasses", kcal: 900, protein: 0, carbs: 0, fat: 100, unit: "100g", reliability: "verifie", labels: ["Vegan"] },
    { id: "f_oeuf", searchName: "oeuf entier", name: "Oeuf entier", foodType: "generic", family: "Œufs", kcal: 140, protein: 12, carbs: 1, fat: 10, unit: "100g", reliability: "verifie", labels: ["Végétarien"] }
  ];

  const content = "import { Food } from '../types';\n\nexport const comprehensiveFoodsDB: Food[] = " + JSON.stringify(newFoods, null, 2) + ";\n";

  fs.writeFileSync('src/data/foodsDB.ts', content);
};

generateFoods();
