const fs = require('fs');

const generateFoods = () => {
  const genericFoods = [
    // Viandes Blanches
    { id: "g_poulet", name: "Blanc de poulet cru", foodType: "generic", family: "Viandes blanches", kcal: 110, protein: 23, carbs: 0, fat: 1.5, unit: "100g", reliability: "verifie" },
    { id: "g_dinde", name: "Blanc de dinde cru", foodType: "generic", family: "Viandes blanches", kcal: 105, protein: 24, carbs: 0, fat: 1, unit: "100g", reliability: "verifie" },
    
    // Viandes Rouges
    { id: "g_boeuf_5", name: "Steak haché boeuf 5% MG", foodType: "generic", family: "Viandes rouges", kcal: 125, protein: 21, carbs: 0, fat: 5, unit: "100g", reliability: "verifie" },
    { id: "g_boeuf_15", name: "Steak haché boeuf 15% MG", foodType: "generic", family: "Viandes rouges", kcal: 215, protein: 20, carbs: 0, fat: 15, unit: "100g", reliability: "verifie" },
    
    // Poissons
    { id: "g_saumon", name: "Saumon cru", foodType: "generic", family: "Poissons gras", kcal: 208, protein: 20, carbs: 0, fat: 13, unit: "100g", reliability: "verifie" },
    { id: "g_cabillaud", name: "Cabillaud cru", foodType: "generic", family: "Poissons maigres", kcal: 82, protein: 18, carbs: 0, fat: 0.7, unit: "100g", reliability: "verifie" },
    { id: "g_thon_boite", name: "Thon au naturel (égoutté)", foodType: "generic", family: "Poissons maigres", kcal: 110, protein: 25, carbs: 0, fat: 0.8, unit: "100g", reliability: "verifie" },
    
    // Oeufs
    { id: "g_oeuf", name: "Oeuf entier cru", foodType: "generic", family: "Œufs", kcal: 140, protein: 12, carbs: 1, fat: 10, unit: "100g", reliability: "verifie" },
    { id: "g_blanc_oeuf", name: "Blanc d'oeuf cru", foodType: "generic", family: "Œufs", kcal: 48, protein: 11, carbs: 0.7, fat: 0.2, unit: "100g", reliability: "verifie" },
    
    // Produits Laitiers (Génériques)
    { id: "g_petit_suisse_0", name: "Petit Suisse 0% MG", foodType: "generic", family: "Produits laitiers", kcal: 44, protein: 9.5, carbs: 4, sugar: 4, fat: 0, unit: "100g", reliability: "complet" },
    { id: "g_petit_suisse_3", name: "Petit Suisse nature (~3% MG)", foodType: "generic", family: "Produits laitiers", kcal: 95, protein: 9.3, carbs: 3.5, fat: 3.2, unit: "100g", reliability: "complet" },
    { id: "g_fb_0", name: "Fromage blanc 0% MG", foodType: "generic", family: "Produits laitiers", kcal: 45, protein: 7.5, carbs: 4.1, fat: 0, unit: "100g", reliability: "verifie" },
    { id: "g_fb_3", name: "Fromage blanc 3% MG", foodType: "generic", family: "Produits laitiers", kcal: 70, protein: 7.2, carbs: 3.8, fat: 3.2, unit: "100g", reliability: "verifie" },
    { id: "g_lait_demi", name: "Lait demi-écrémé", foodType: "generic", family: "Produits laitiers", kcal: 47, protein: 3.3, carbs: 4.8, fat: 1.5, unit: "100ml", reliability: "verifie" },
    { id: "g_gruyere", name: "Gruyère / Emmental râpé", foodType: "generic", family: "Produits laitiers", kcal: 370, protein: 28, carbs: 0.5, fat: 28, unit: "100g", reliability: "verifie" },
    
    // Féculents & Légumineuses
    { id: "g_riz_basmati", name: "Riz basmati (cru)", foodType: "generic", family: "Féculents et céréales", kcal: 350, protein: 8, carbs: 78, fat: 1, unit: "100g", reliability: "verifie" },
    { id: "g_pates", name: "Pâtes sèches classiques (crues)", foodType: "generic", family: "Féculents et céréales", kcal: 355, protein: 12, carbs: 71, fat: 1.5, unit: "100g", reliability: "verifie" },
    { id: "g_patate", name: "Pomme de terre (crue)", foodType: "generic", family: "Féculents et céréales", kcal: 85, protein: 2, carbs: 19, fat: 0.1, unit: "100g", reliability: "verifie" },
    { id: "g_patate_douce", name: "Patate douce (crue)", foodType: "generic", family: "Féculents et céréales", kcal: 86, protein: 1.6, carbs: 20, fat: 0.1, unit: "100g", reliability: "verifie" },
    { id: "g_avoine", name: "Flocons d'avoine", foodType: "generic", family: "Féculents et céréales", kcal: 370, protein: 13, carbs: 60, fat: 7, unit: "100g", reliability: "verifie" },
    { id: "g_lentilles", name: "Lentilles vertes (crues)", foodType: "generic", family: "Légumineuses", kcal: 338, protein: 25, carbs: 53, fat: 1, unit: "100g", reliability: "verifie" },
    { id: "g_pois_chiche", name: "Pois chiches (conserve égoutté)", foodType: "generic", family: "Légumineuses", kcal: 139, protein: 7, carbs: 20, fat: 2.5, unit: "100g", reliability: "verifie" },

    // Légumes & Fruits
    { id: "g_brocoli", name: "Brocoli", foodType: "generic", family: "Légumes", kcal: 34, protein: 2.8, carbs: 4, fat: 0.4, unit: "100g", reliability: "verifie" },
    { id: "g_haricot_vert", name: "Haricots verts", foodType: "generic", family: "Légumes", kcal: 31, protein: 1.8, carbs: 4.5, fat: 0.2, unit: "100g", reliability: "verifie" },
    { id: "g_courgette", name: "Courgette", foodType: "generic", family: "Légumes", kcal: 17, protein: 1.2, carbs: 3, fat: 0.3, unit: "100g", reliability: "verifie" },
    { id: "g_tomate", name: "Tomate", foodType: "generic", family: "Légumes", kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2, unit: "100g", reliability: "verifie" },
    { id: "g_banane", name: "Banane", foodType: "generic", family: "Fruits", kcal: 89, protein: 1.1, carbs: 23, fat: 0.3, unit: "100g", reliability: "verifie" },
    { id: "g_pomme", name: "Pomme", foodType: "generic", family: "Fruits", kcal: 52, protein: 0.3, carbs: 14, fat: 0.2, unit: "100g", reliability: "verifie" },
    { id: "g_fraises", name: "Fraises", foodType: "generic", family: "Fruits", kcal: 32, protein: 0.7, carbs: 7.7, fat: 0.3, unit: "100g", reliability: "verifie" },

    // Matières grasses & Oléagineux
    { id: "g_huile_olive", name: "Huile d'olive", foodType: "generic", family: "Matières grasses", kcal: 900, protein: 0, carbs: 0, fat: 100, saturatedFat: 14, unit: "100g", reliability: "verifie" },
    { id: "g_beurre", name: "Beurre doux 82% MG", foodType: "generic", family: "Matières grasses", kcal: 745, protein: 0.7, carbs: 0.6, fat: 82, saturatedFat: 55, unit: "100g", reliability: "verifie" },
    { id: "g_amandes", name: "Amandes entières", foodType: "generic", family: "Oléagineux et graines", kcal: 600, protein: 21, carbs: 9, fat: 50, unit: "100g", reliability: "verifie" },
    { id: "g_noix", name: "Cerneaux de noix", foodType: "generic", family: "Oléagineux et graines", kcal: 654, protein: 15, carbs: 13, fat: 65, unit: "100g", reliability: "verifie" },
    { id: "g_avocat", name: "Avocat", foodType: "generic", family: "Matières grasses", kcal: 160, protein: 2, carbs: 9, fat: 15, unit: "100g", reliability: "verifie" },

    // Pains
    { id: "g_pain_complet", name: "Pain de mie complet", foodType: "generic", family: "Pains et assimilés", kcal: 250, protein: 9, carbs: 43, fat: 3.5, unit: "100g", reliability: "verifie" },
    { id: "g_baguette", name: "Baguette tradition", foodType: "generic", family: "Pains et assimilés", kcal: 270, protein: 9, carbs: 55, fat: 1.2, unit: "100g", reliability: "verifie" }
  ];

  const brandFoods = [
    // PETIT SUISSE BRANDS
    { id: "ps_danone_nature", searchName: "petit suisse danone nature", name: "Petit Suisse Nature", brand: "Danone", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 95, protein: 9.4, carbs: 3.6, sugar: 3.6, fat: 3.2, saturatedFat: 2.2, unit: "100g", barcode: "3033490004561", reliability: "verifie", nutriScore: "B" },
    { id: "ps_yoplait_0", searchName: "petit suisse 0 yoplait", name: "Mon Petit Suisse 0%", brand: "Yoplait", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 45, protein: 9.2, carbs: 4, sugar: 4, fat: 0, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "ps_repere", searchName: "petit suisse marque repere leclerc delisse", name: "Petit Suisse Nature Délisse", brand: "Marque Repère", shop: "E.Leclerc", family: "Produits laitiers", foodType: "custom", kcal: 96, protein: 9.3, carbs: 3.5, fat: 3.3, unit: "100g", reliability: "complet", nutriScore: "B" },
    { id: "ps_carrefour", searchName: "petit suisse carrefour", name: "Petit Suisse Nature", brand: "Carrefour", shop: "Carrefour", family: "Produits laitiers", foodType: "custom", kcal: 95, protein: 9.3, carbs: 3.5, fat: 3.2, unit: "100g", reliability: "verifie", nutriScore: "B" },

    // BJORG
    { id: "bjorg_amande", searchName: "boisson amande bjorg sans sucres", name: "Boisson Amande Sans Sucres Ajoutés", brand: "Bjorg", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 24, protein: 0.8, carbs: 0.1, fat: 2.1, unit: "100ml", barcode: "3229820129482", reliability: "complet", labels: ["Bio", "Vegan", "Sans sucres ajoutés"], nutriScore: "B" },
    { id: "bjorg_amande_vanille", searchName: "boisson amande vanille bjorg", name: "Boisson Amande Vanille", brand: "Bjorg", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 38, protein: 0.4, carbs: 4.5, fat: 1.8, unit: "100ml", barcode: "3229820786518", reliability: "verifie", labels: ["Bio", "Vegan"], nutriScore: "B" },
    { id: "bjorg_avoine", searchName: "boisson avoine bjorg", name: "Boisson Avoine", brand: "Bjorg", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 47, protein: 0.5, carbs: 7.9, sugar: 4.9, fat: 1.3, unit: "100ml", reliability: "complet", labels: ["Bio", "Vegan"], nutriScore: "B" },
    { id: "bjorg_muesli_sans_sucres", searchName: "muesli bjorg sans sucres", name: "Muesli Sans Sucres Ajoutés", brand: "Bjorg", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 367, protein: 11, carbs: 59, sugar: 1.5, fat: 7.5, unit: "100g", reliability: "verifie", labels: ["Bio", "Vegan", "Sans sucres ajoutés"], nutriScore: "A" },

    // LAITIERS BRANDS (FROMAGE BLANC, SKYR)
    { id: "fb_yoplait_0", searchName: "fromage blanc 0 yoplait", name: "Fromage Blanc 0% Nature", brand: "Yoplait", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 43, protein: 7.5, carbs: 4.1, sugar: 4.1, fat: 0, unit: "100g", barcode: "3023290008453", reliability: "verifie", nutriScore: "A" },
    { id: "fb_danone_0", searchName: "fromage blanc 0 danone", name: "Fromage Blanc 0% Nature", brand: "Danone", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 45, protein: 7.6, carbs: 4.2, sugar: 4.2, fat: 0, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "fb_carrefour_0", searchName: "fromage blanc 0 carrefour", name: "Fromage Blanc 0% Nature", brand: "Carrefour", shop: "Carrefour", family: "Produits laitiers", foodType: "custom", kcal: 42, protein: 7.4, carbs: 4.0, sugar: 4.0, fat: 0, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "fb_repaire_0", searchName: "fromage blanc 0 marque repere leclerc", name: "Fromage Blanc 0% Nature Délisse", brand: "Marque Repère", shop: "E.Leclerc", family: "Produits laitiers", foodType: "custom", kcal: 44, protein: 7.3, carbs: 4.2, sugar: 4.2, fat: 0, unit: "100g", reliability: "partiel", nutriScore: "A" },
    { id: "fb_yoplait_3", searchName: "fromage blanc 3 yoplait", name: "Fromage Blanc 3.2% Nature", brand: "Yoplait", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 68, protein: 6.9, carbs: 3.8, sugar: 3.8, fat: 3.2, saturatedFat: 2.1, unit: "100g", reliability: "verifie", nutriScore: "B" },
    { id: "skyr_siggis", searchName: "skyr siggis nature", name: "Skyr Nature", brand: "Siggi's", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 62, protein: 11, carbs: 4, sugar: 4, fat: 0, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "skyr_carrefour", searchName: "skyr carrefour nature", name: "Skyr Nature", brand: "Carrefour", shop: "Carrefour", family: "Produits laitiers", foodType: "custom", kcal: 60, protein: 10, carbs: 4, sugar: 4, fat: 0, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "skyr_milbona", searchName: "skyr milbona lidl nature", name: "Skyr Nature", brand: "Milbona", shop: "Lidl", family: "Produits laitiers", foodType: "custom", kcal: 62, protein: 11, carbs: 4, sugar: 4, fat: 0.2, unit: "100g", reliability: "complet", nutriScore: "A" },

    // ALPRO / SOJASUN
    { id: "alpro_soja", searchName: "boisson soja nature alpro", name: "Boisson Soja Nature", brand: "Alpro", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 39, protein: 3.0, carbs: 2.5, sugar: 2.5, fat: 1.8, unit: "100ml", reliability: "verifie", labels: ["Vegan"], nutriScore: "A" },
    { id: "sojasun_nature", searchName: "dessert soja nature sojasun", name: "Spécialité Soja Nature", brand: "Sojasun", shop: "Général", family: "Alternatives végétales", foodType: "custom", kcal: 43, protein: 4.6, carbs: 0.5, sugar: 0, fat: 2.4, unit: "100g", reliability: "verifie", labels: ["Vegan"], nutriScore: "A" },

    // FECULENTS BRANDS
    { id: "panzani_spaghetti", searchName: "pates spaghetti panzani", name: "Spaghetti", brand: "Panzani", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 362, protein: 12, carbs: 72, sugar: 3, fat: 1.5, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "barilla_penne", searchName: "pates penne rigate barilla", name: "Penne Rigate", brand: "Barilla", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 359, protein: 14, carbs: 70.2, sugar: 3.5, fat: 2, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "quaker_avoine", searchName: "flocons avoine quaker oats", name: "Flocons d'Avoine", brand: "Quaker", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 374, protein: 11, carbs: 60, sugar: 1.1, fat: 8, unit: "100g", reliability: "verifie", nutriScore: "A" },
    
    // MEATS BRANDS
    { id: "steak_leclerc_5", searchName: "steak hache 5 leclerc repere", name: "Steak haché pur boeuf 5% MG", brand: "Marque Repère", shop: "E.Leclerc", family: "Viandes rouges", foodType: "custom", kcal: 125, protein: 21, carbs: 0, fat: 5, saturatedFat: 2.2, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "poulet_fleury", searchName: "blanc poulet roti fleury michon", name: "Blanc de Poulet Rôti", brand: "Fleury Michon", shop: "Général", family: "Viandes blanches", foodType: "custom", kcal: 105, protein: 21, carbs: 0.5, fat: 1.5, unit: "100g", reliability: "complet", nutriScore: "B" },
    { id: "herta_jambon", searchName: "jambon superieur herta sans nitrites", name: "Jambon Supérieur Sans Nitrites", brand: "Herta", shop: "Général", family: "Viandes blanches", foodType: "custom", kcal: 114, protein: 20, carbs: 0.5, fat: 3.5, saturatedFat: 1.3, unit: "100g", reliability: "verifie", nutriScore: "C" },
    
    // COMPLEMENTS (NUTRIPURE, MYPROTEIN)
    { id: "f_whey", searchName: "whey isolate nutripure", name: "Whey Isolate", brand: "Nutripure", shop: "En ligne", family: "Compléments", foodType: "custom", kcal: 374, protein: 94, carbs: 1.2, fat: 0.4, unit: "100g", reliability: "verifie" },
    { id: "whey_myprotein", searchName: "whey isolate myprotein impact", name: "Impact Whey Isolate", brand: "MyProtein", shop: "En ligne", family: "Compléments", foodType: "custom", kcal: 373, protein: 90, carbs: 2.5, fat: 0.3, unit: "100g", reliability: "complet" }
  ];

  const content = "import { Food } from '../types';\n\nexport const comprehensiveFoodsDB: Food[] = " + JSON.stringify([...genericFoods, ...brandFoods], null, 2) + ";\n";

  fs.writeFileSync('src/data/foodsDB.ts', content);
};

generateFoods();
