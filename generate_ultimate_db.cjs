const fs = require('fs');

const generateFoods = () => {
  const genericFoods = [
    // Viandes Blanches
    { id: "g_poulet", name: "Blanc de poulet cru", foodType: "generic", family: "Viandes blanches", kcal: 110, protein: 23, carbs: 0, fat: 1.5, unit: "100g", reliability: "verifie" },
    { id: "g_dinde", name: "Blanc de dinde cru", foodType: "generic", family: "Viandes blanches", kcal: 105, protein: 24, carbs: 0, fat: 1, unit: "100g", reliability: "verifie" },
    { id: "g_veau", name: "Escalope de veau cru", foodType: "generic", family: "Viandes blanches", kcal: 106, protein: 20, carbs: 0, fat: 2.5, unit: "100g", reliability: "complet" },
    
    // Viandes Rouges
    { id: "g_boeuf_5", name: "Steak haché boeuf 5% MG", foodType: "generic", family: "Viandes rouges", kcal: 125, protein: 21, carbs: 0, fat: 5, unit: "100g", reliability: "verifie" },
    { id: "g_boeuf_15", name: "Steak haché boeuf 15% MG", foodType: "generic", family: "Viandes rouges", kcal: 215, protein: 20, carbs: 0, fat: 15, unit: "100g", reliability: "verifie" },
    { id: "g_porc", name: "Filet mignon de porc cru", foodType: "generic", family: "Viandes rouges", kcal: 115, protein: 22, carbs: 0, fat: 3, unit: "100g", reliability: "complet" },
    
    // Poissons & Fruits de mer
    { id: "g_saumon", name: "Saumon cru", foodType: "generic", family: "Poissons gras", kcal: 208, protein: 20, carbs: 0, fat: 13, unit: "100g", reliability: "verifie" },
    { id: "g_maquereau", name: "Maquereau cru", foodType: "generic", family: "Poissons gras", kcal: 262, protein: 19, carbs: 0, fat: 20, unit: "100g", reliability: "complet" },
    { id: "g_cabillaud", name: "Cabillaud cru", foodType: "generic", family: "Poissons maigres", kcal: 82, protein: 18, carbs: 0, fat: 0.7, unit: "100g", reliability: "verifie" },
    { id: "g_thon_boite", name: "Thon au naturel (égoutté)", foodType: "generic", family: "Poissons maigres", kcal: 110, protein: 25, carbs: 0, fat: 0.8, unit: "100g", reliability: "verifie" },
    { id: "g_crevettes", name: "Crevettes cuites décortiquées", foodType: "generic", family: "Fruits de mer", kcal: 99, protein: 21, carbs: 1, fat: 1, unit: "100g", reliability: "complet" },
    
    // Oeufs
    { id: "g_oeuf", name: "Oeuf entier cru", foodType: "generic", family: "Œufs", kcal: 140, protein: 12, carbs: 1, fat: 10, unit: "100g", reliability: "verifie" },
    { id: "g_blanc_oeuf", name: "Blanc d'oeuf cru", foodType: "generic", family: "Œufs", kcal: 48, protein: 11, carbs: 0.7, fat: 0.2, unit: "100g", reliability: "verifie" },
    
    // Produits Laitiers (Génériques)
    { id: "g_petit_suisse_0", name: "Petit Suisse 0% MG", foodType: "generic", family: "Produits laitiers", kcal: 44, protein: 9.5, carbs: 4, sugar: 4, fat: 0, unit: "100g", reliability: "complet" },
    { id: "g_petit_suisse_3", name: "Petit Suisse nature (~3% MG)", foodType: "generic", family: "Produits laitiers", kcal: 95, protein: 9.3, carbs: 3.5, fat: 3.2, unit: "100g", reliability: "complet" },
    { id: "g_fb_0", name: "Fromage blanc 0% MG", foodType: "generic", family: "Produits laitiers", kcal: 45, protein: 7.5, carbs: 4.1, fat: 0, unit: "100g", reliability: "verifie" },
    { id: "g_fb_3", name: "Fromage blanc 3% MG", foodType: "generic", family: "Produits laitiers", kcal: 70, protein: 7.2, carbs: 3.8, fat: 3.2, unit: "100g", reliability: "verifie" },
    { id: "g_skyr", name: "Skyr nature", foodType: "generic", family: "Produits laitiers", kcal: 62, protein: 10, carbs: 4, fat: 0.2, unit: "100g", reliability: "verifie" },
    { id: "g_lait_demi", name: "Lait demi-écrémé", foodType: "generic", family: "Produits laitiers", kcal: 47, protein: 3.3, carbs: 4.8, fat: 1.5, unit: "100ml", reliability: "verifie" },
    { id: "g_gruyere", name: "Gruyère / Emmental râpé", foodType: "generic", family: "Produits laitiers", kcal: 370, protein: 28, carbs: 0.5, fat: 28, unit: "100g", reliability: "verifie" },
    { id: "g_mozzarella", name: "Mozzarella au lait de vache", foodType: "generic", family: "Produits laitiers", kcal: 247, protein: 18, carbs: 1.5, fat: 19, unit: "100g", reliability: "complet" },
    { id: "g_feta", name: "Feta", foodType: "generic", family: "Produits laitiers", kcal: 264, protein: 14, carbs: 1.5, fat: 21, unit: "100g", reliability: "complet" },
    
    // Féculents & Légumineuses
    { id: "g_riz_basmati", name: "Riz basmati (cru)", foodType: "generic", family: "Féculents et céréales", kcal: 350, protein: 8, carbs: 78, fat: 1, unit: "100g", reliability: "verifie" },
    { id: "g_pates", name: "Pâtes sèches classiques (crues)", foodType: "generic", family: "Féculents et céréales", kcal: 355, protein: 12, carbs: 71, fat: 1.5, unit: "100g", reliability: "verifie" },
    { id: "g_patate", name: "Pomme de terre (crue)", foodType: "generic", family: "Féculents et céréales", kcal: 85, protein: 2, carbs: 19, fat: 0.1, unit: "100g", reliability: "verifie" },
    { id: "g_patate_douce", name: "Patate douce (crue)", foodType: "generic", family: "Féculents et céréales", kcal: 86, protein: 1.6, carbs: 20, fat: 0.1, unit: "100g", reliability: "verifie" },
    { id: "g_avoine", name: "Flocons d'avoine", foodType: "generic", family: "Féculents et céréales", kcal: 370, protein: 13, carbs: 60, fat: 7, unit: "100g", reliability: "verifie" },
    { id: "g_quinoa", name: "Quinoa (cru)", foodType: "generic", family: "Féculents et céréales", kcal: 368, protein: 14, carbs: 64, fat: 6, unit: "100g", reliability: "complet" },
    { id: "g_lentilles", name: "Lentilles vertes (crues)", foodType: "generic", family: "Légumineuses", kcal: 338, protein: 25, carbs: 53, fat: 1, unit: "100g", reliability: "verifie" },
    { id: "g_pois_chiche", name: "Pois chiches (conserve égoutté)", foodType: "generic", family: "Légumineuses", kcal: 139, protein: 7, carbs: 20, fat: 2.5, unit: "100g", reliability: "verifie" },

    // Légumes & Fruits
    { id: "g_brocoli", name: "Brocoli", foodType: "generic", family: "Légumes", kcal: 34, protein: 2.8, carbs: 4, fat: 0.4, unit: "100g", reliability: "verifie" },
    { id: "g_haricot_vert", name: "Haricots verts", foodType: "generic", family: "Légumes", kcal: 31, protein: 1.8, carbs: 4.5, fat: 0.2, unit: "100g", reliability: "verifie" },
    { id: "g_courgette", name: "Courgette", foodType: "generic", family: "Légumes", kcal: 17, protein: 1.2, carbs: 3, fat: 0.3, unit: "100g", reliability: "verifie" },
    { id: "g_tomate", name: "Tomate", foodType: "generic", family: "Légumes", kcal: 18, protein: 0.9, carbs: 3.9, fat: 0.2, unit: "100g", reliability: "verifie" },
    { id: "g_carotte", name: "Carotte", foodType: "generic", family: "Légumes", kcal: 36, protein: 0.8, carbs: 7.6, fat: 0.2, unit: "100g", reliability: "complet" },
    { id: "g_poivron", name: "Poivron rouge", foodType: "generic", family: "Légumes", kcal: 26, protein: 1, carbs: 4.7, fat: 0.3, unit: "100g", reliability: "complet" },
    { id: "g_banane", name: "Banane", foodType: "generic", family: "Fruits", kcal: 89, protein: 1.1, carbs: 23, fat: 0.3, unit: "100g", reliability: "verifie" },
    { id: "g_pomme", name: "Pomme", foodType: "generic", family: "Fruits", kcal: 52, protein: 0.3, carbs: 14, fat: 0.2, unit: "100g", reliability: "verifie" },
    { id: "g_fraises", name: "Fraises", foodType: "generic", family: "Fruits", kcal: 32, protein: 0.7, carbs: 7.7, fat: 0.3, unit: "100g", reliability: "verifie" },
    { id: "g_myrtilles", name: "Myrtilles", foodType: "generic", family: "Fruits", kcal: 57, protein: 0.7, carbs: 14, fat: 0.3, unit: "100g", reliability: "complet" },
    { id: "g_kiwi", name: "Kiwi", foodType: "generic", family: "Fruits", kcal: 61, protein: 1.1, carbs: 15, fat: 0.5, unit: "100g", reliability: "complet" },

    // Matières grasses & Oléagineux
    { id: "g_huile_olive", name: "Huile d'olive", foodType: "generic", family: "Matières grasses", kcal: 900, protein: 0, carbs: 0, fat: 100, saturatedFat: 14, unit: "100g", reliability: "verifie" },
    { id: "g_huile_colza", name: "Huile de colza", foodType: "generic", family: "Matières grasses", kcal: 900, protein: 0, carbs: 0, fat: 100, saturatedFat: 7, unit: "100g", reliability: "complet" },
    { id: "g_beurre", name: "Beurre doux 82% MG", foodType: "generic", family: "Matières grasses", kcal: 745, protein: 0.7, carbs: 0.6, fat: 82, saturatedFat: 55, unit: "100g", reliability: "verifie" },
    { id: "g_amandes", name: "Amandes entières", foodType: "generic", family: "Oléagineux et graines", kcal: 600, protein: 21, carbs: 9, fat: 50, unit: "100g", reliability: "verifie" },
    { id: "g_noix", name: "Cerneaux de noix", foodType: "generic", family: "Oléagineux et graines", kcal: 654, protein: 15, carbs: 13, fat: 65, unit: "100g", reliability: "verifie" },
    { id: "g_cajou", name: "Noix de cajou nature", foodType: "generic", family: "Oléagineux et graines", kcal: 581, protein: 18, carbs: 30, fat: 44, unit: "100g", reliability: "complet" },
    { id: "g_beurre_cacahuete", name: "Beurre de cacahuète nature", foodType: "generic", family: "Oléagineux et graines", kcal: 588, protein: 25, carbs: 16, fat: 50, unit: "100g", reliability: "complet" },
    { id: "g_avocat", name: "Avocat", foodType: "generic", family: "Matières grasses", kcal: 160, protein: 2, carbs: 9, fat: 15, unit: "100g", reliability: "verifie" },

    // Pains & Assimilés
    { id: "g_pain_complet", name: "Pain de mie complet", foodType: "generic", family: "Pains et assimilés", kcal: 250, protein: 9, carbs: 43, fat: 3.5, unit: "100g", reliability: "verifie" },
    { id: "g_baguette", name: "Baguette tradition", foodType: "generic", family: "Pains et assimilés", kcal: 270, protein: 9, carbs: 55, fat: 1.2, unit: "100g", reliability: "verifie" },
    { id: "g_galette_riz", name: "Galette de riz soufflé", foodType: "generic", family: "Pains et assimilés", kcal: 380, protein: 8, carbs: 82, fat: 2, unit: "100g", reliability: "complet" }
  ];

  const brandFoods = [
    // --- PRODUITS LAITIERS ---
    // Petit Suisse
    { id: "ps_danone_nature", searchName: "petit suisse danone nature", name: "Petit Suisse Nature", brand: "Danone", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 95, protein: 9.4, carbs: 3.6, sugar: 3.6, fat: 3.2, saturatedFat: 2.2, unit: "100g", barcode: "3033490004561", reliability: "verifie", nutriScore: "B" },
    { id: "ps_yoplait_0", searchName: "petit suisse 0 yoplait", name: "Mon Petit Suisse 0%", brand: "Yoplait", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 45, protein: 9.2, carbs: 4, sugar: 4, fat: 0, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "ps_repere", searchName: "petit suisse marque repere leclerc delisse", name: "Petit Suisse Nature Délisse", brand: "Marque Repère", shop: "E.Leclerc", family: "Produits laitiers", foodType: "custom", kcal: 96, protein: 9.3, carbs: 3.5, fat: 3.3, unit: "100g", reliability: "complet", nutriScore: "B" },
    { id: "ps_carrefour", searchName: "petit suisse carrefour", name: "Petit Suisse Nature", brand: "Carrefour", shop: "Carrefour", family: "Produits laitiers", foodType: "custom", kcal: 95, protein: 9.3, carbs: 3.5, fat: 3.2, unit: "100g", reliability: "verifie", nutriScore: "B" },
    { id: "ps_auchan", searchName: "petit suisse auchan", name: "Petit Suisse Nature", brand: "Auchan", shop: "Auchan", family: "Produits laitiers", foodType: "custom", kcal: 96, protein: 9.4, carbs: 3.6, fat: 3.3, unit: "100g", reliability: "complet", nutriScore: "B" },

    // Fromage Blanc & Skyr
    { id: "fb_yoplait_0", searchName: "fromage blanc 0 yoplait", name: "Fromage Blanc 0% Nature", brand: "Yoplait", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 43, protein: 7.5, carbs: 4.1, sugar: 4.1, fat: 0, unit: "100g", barcode: "3023290008453", reliability: "verifie", nutriScore: "A" },
    { id: "fb_danone_0", searchName: "fromage blanc 0 danone", name: "Fromage Blanc 0% Nature", brand: "Danone", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 45, protein: 7.6, carbs: 4.2, sugar: 4.2, fat: 0, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "fb_carrefour_0", searchName: "fromage blanc 0 carrefour", name: "Fromage Blanc 0% Nature", brand: "Carrefour", shop: "Carrefour", family: "Produits laitiers", foodType: "custom", kcal: 42, protein: 7.4, carbs: 4.0, sugar: 4.0, fat: 0, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "fb_repaire_0", searchName: "fromage blanc 0 marque repere leclerc", name: "Fromage Blanc 0% Nature Délisse", brand: "Marque Repère", shop: "E.Leclerc", family: "Produits laitiers", foodType: "custom", kcal: 44, protein: 7.3, carbs: 4.2, sugar: 4.2, fat: 0, unit: "100g", reliability: "partiel", nutriScore: "A" },
    { id: "fb_yoplait_3", searchName: "fromage blanc 3 yoplait", name: "Fromage Blanc 3.2% Nature", brand: "Yoplait", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 68, protein: 6.9, carbs: 3.8, sugar: 3.8, fat: 3.2, saturatedFat: 2.1, unit: "100g", reliability: "verifie", nutriScore: "B" },
    { id: "fb_intermarche", searchName: "fromage blanc paturages intermarche", name: "Fromage Blanc Lissé 3.2%", brand: "Pâturages", shop: "Intermarché", family: "Produits laitiers", foodType: "custom", kcal: 69, protein: 7.1, carbs: 4, sugar: 4, fat: 3.2, unit: "100g", reliability: "complet", nutriScore: "B" },
    
    { id: "skyr_siggis", searchName: "skyr siggis nature", name: "Skyr Nature", brand: "Siggi's", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 62, protein: 11, carbs: 4, sugar: 4, fat: 0, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "skyr_carrefour", searchName: "skyr carrefour nature", name: "Skyr Nature", brand: "Carrefour", shop: "Carrefour", family: "Produits laitiers", foodType: "custom", kcal: 60, protein: 10, carbs: 4, sugar: 4, fat: 0, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "skyr_milbona", searchName: "skyr milbona lidl nature", name: "Skyr Nature", brand: "Milbona", shop: "Lidl", family: "Produits laitiers", foodType: "custom", kcal: 62, protein: 11, carbs: 4, sugar: 4, fat: 0.2, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "skyr_arla", searchName: "skyr arla nature", name: "Skyr Nature", brand: "Arla", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 63, protein: 11, carbs: 4, sugar: 4, fat: 0.2, unit: "100g", reliability: "complet", nutriScore: "A" },
    
    // Yaourts & Desserts
    { id: "activia_nature", searchName: "activia nature danone", name: "Activia Nature", brand: "Danone", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 66, protein: 4, carbs: 4.8, sugar: 4.8, fat: 3.4, unit: "100g", reliability: "complet", nutriScore: "B" },
    { id: "danette_chocolat", searchName: "danette chocolat", name: "Danette Crème Dessert Chocolat", brand: "Danone", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 122, protein: 3.3, carbs: 20, sugar: 17, fat: 3, unit: "100g", reliability: "complet", nutriScore: "C" },

    // Lait & Crème
    { id: "lait_candia", searchName: "lait demi ecreme candia grandlait", name: "GrandLait Demi-écrémé", brand: "Candia", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 46, protein: 3.3, carbs: 4.8, sugar: 4.8, fat: 1.5, unit: "100ml", reliability: "verifie", nutriScore: "B" },
    { id: "lait_lactel", searchName: "lait demi ecreme lactel", name: "Lait Demi-écrémé", brand: "Lactel", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 46, protein: 3.2, carbs: 4.8, sugar: 4.8, fat: 1.5, unit: "100ml", reliability: "complet", nutriScore: "B" },
    { id: "creme_ellevire", searchName: "creme entiere fluide elle vire", name: "Crème Fluide Entière 30% MG", brand: "Elle & Vire", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 292, protein: 2, carbs: 3, sugar: 3, fat: 30, unit: "100ml", reliability: "complet", nutriScore: "D" },

    // Fromages
    { id: "kiri", searchName: "kiri", name: "Kiri Crème", brand: "Kiri", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 312, protein: 9, carbs: 3.5, sugar: 3.5, fat: 29, unit: "100g", reliability: "complet", nutriScore: "D" },
    { id: "babybel", searchName: "mini babybel", name: "Mini Babybel Rouge", brand: "Babybel", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 322, protein: 23, carbs: 0.1, sugar: 0.1, fat: 25.5, unit: "100g", reliability: "complet", nutriScore: "D" },
    { id: "philadelphia", searchName: "philadelphia nature", name: "Philadelphia Nature", brand: "Philadelphia", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 235, protein: 5.4, carbs: 4.3, sugar: 4.3, fat: 21.5, unit: "100g", reliability: "complet", nutriScore: "D" },
    { id: "president_camembert", searchName: "camembert president", name: "Camembert", brand: "Président", shop: "Général", family: "Produits laitiers", foodType: "custom", kcal: 279, protein: 18, carbs: 0.1, sugar: 0.1, fat: 23, unit: "100g", reliability: "complet", nutriScore: "D" },

    // --- BOISSONS VEGETALES & ALTERNATIVES ---
    // Bjorg
    { id: "bjorg_amande", searchName: "boisson amande bjorg sans sucres", name: "Boisson Amande Sans Sucres Ajoutés", brand: "Bjorg", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 24, protein: 0.8, carbs: 0.1, fat: 2.1, unit: "100ml", barcode: "3229820129482", reliability: "complet", labels: ["Bio", "Vegan", "Sans sucres ajoutés"], nutriScore: "B" },
    { id: "bjorg_amande_vanille", searchName: "boisson amande vanille bjorg", name: "Boisson Amande Vanille", brand: "Bjorg", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 38, protein: 0.4, carbs: 4.5, fat: 1.8, unit: "100ml", barcode: "3229820786518", reliability: "verifie", labels: ["Bio", "Vegan"], nutriScore: "B" },
    { id: "bjorg_avoine", searchName: "boisson avoine bjorg", name: "Boisson Avoine", brand: "Bjorg", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 47, protein: 0.5, carbs: 7.9, sugar: 4.9, fat: 1.3, unit: "100ml", reliability: "complet", labels: ["Bio", "Vegan"], nutriScore: "B" },
    { id: "bjorg_soja", searchName: "boisson soja bjorg nature", name: "Boisson Soja Nature", brand: "Bjorg", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 39, protein: 3.3, carbs: 1.3, sugar: 1.1, fat: 2.1, unit: "100ml", reliability: "complet", labels: ["Bio", "Vegan"], nutriScore: "A" },
    { id: "bjorg_muesli_sans_sucres", searchName: "muesli bjorg sans sucres", name: "Muesli Sans Sucres Ajoutés", brand: "Bjorg", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 367, protein: 11, carbs: 59, sugar: 1.5, fat: 7.5, unit: "100g", reliability: "verifie", labels: ["Bio", "Vegan", "Sans sucres ajoutés"], nutriScore: "A" },

    // Alpro & Sojasun
    { id: "alpro_soja", searchName: "boisson soja nature alpro", name: "Boisson Soja Nature", brand: "Alpro", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 39, protein: 3.0, carbs: 2.5, sugar: 2.5, fat: 1.8, unit: "100ml", reliability: "verifie", labels: ["Vegan"], nutriScore: "A" },
    { id: "alpro_amande", searchName: "boisson amande sans sucres alpro", name: "Boisson Amande Sans Sucres", brand: "Alpro", shop: "Général", family: "Boissons végétales", foodType: "custom", kcal: 13, protein: 0.4, carbs: 0, sugar: 0, fat: 1.1, unit: "100ml", reliability: "complet", labels: ["Vegan", "Sans sucres ajoutés"], nutriScore: "B" },
    { id: "sojasun_nature", searchName: "dessert soja nature sojasun", name: "Spécialité Soja Nature", brand: "Sojasun", shop: "Général", family: "Alternatives végétales", foodType: "custom", kcal: 43, protein: 4.6, carbs: 0.5, sugar: 0, fat: 2.4, unit: "100g", reliability: "verifie", labels: ["Vegan"], nutriScore: "A" },
    { id: "cereal_bio_galette", searchName: "galette soja tomate cereal bio", name: "Galette Soja & Tomate", brand: "Céréal Bio", shop: "Général", family: "Alternatives végétales", foodType: "custom", kcal: 184, protein: 14, carbs: 9, sugar: 2.5, fat: 9, unit: "100g", reliability: "complet", labels: ["Bio", "Végétarien"], nutriScore: "A" },

    // --- FECULENTS, PATES & CEREALES ---
    { id: "panzani_spaghetti", searchName: "pates spaghetti panzani", name: "Spaghetti", brand: "Panzani", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 362, protein: 12, carbs: 72, sugar: 3, fat: 1.5, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "barilla_penne", searchName: "pates penne rigate barilla", name: "Penne Rigate", brand: "Barilla", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 359, protein: 14, carbs: 70.2, sugar: 3.5, fat: 2, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "lustucru_pates_fraiches", searchName: "pates fraiches tagliatelles lustucru", name: "Tagliatelles Fraîches", brand: "Lustucru", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 288, protein: 11, carbs: 54, sugar: 2, fat: 3, unit: "100g", reliability: "complet", nutriScore: "A" },
    
    // Cereales
    { id: "quaker_avoine", searchName: "flocons avoine quaker oats", name: "Flocons d'Avoine", brand: "Quaker", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 374, protein: 11, carbs: 60, sugar: 1.1, fat: 8, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "kelloggs_special_k", searchName: "special k nature kelloggs", name: "Special K Nature", brand: "Kellogg's", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 382, protein: 14, carbs: 75, sugar: 15, fat: 1.5, unit: "100g", reliability: "complet", nutriScore: "B" },
    { id: "nestle_fitness", searchName: "fitness nature nestle", name: "Fitness Nature", brand: "Nestlé", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 365, protein: 9.3, carbs: 74.5, sugar: 10.8, fat: 1.9, unit: "100g", reliability: "complet", nutriScore: "B" },
    { id: "jordans_muesli", searchName: "muesli sans sucres ajoutes jordans", name: "Muesli Sans Sucres Ajoutés", brand: "Jordans", shop: "Général", family: "Féculents et céréales", foodType: "custom", kcal: 370, protein: 10.5, carbs: 64, sugar: 14, fat: 5.5, unit: "100g", reliability: "complet", nutriScore: "A" },

    // Pains & Assimilés
    { id: "harrys_100mie", searchName: "pain de mie harrys 100 mie complet", name: "100% Mie Complet", brand: "Harrys", shop: "Général", family: "Pains et assimilés", foodType: "custom", kcal: 254, protein: 9, carbs: 41.5, sugar: 4, fat: 4.5, unit: "100g", reliability: "verifie", nutriScore: "B" },
    { id: "jacquet_sans_sucres", searchName: "pain de mie jacquet sans sucres ajoutes complet", name: "Pain de mie Complet Sans Sucres Ajoutés", brand: "Jacquet", shop: "Général", family: "Pains et assimilés", foodType: "custom", kcal: 247, protein: 9.7, carbs: 42, sugar: 1.5, fat: 3.5, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "la_boulangere_brioche", searchName: "brioche tressee la boulangere", name: "Brioche Tressée", brand: "La Boulangère", shop: "Général", family: "Pains et assimilés", foodType: "custom", kcal: 343, protein: 7.7, carbs: 49, sugar: 13, fat: 12, unit: "100g", reliability: "complet", nutriScore: "C" },

    // Biscuits / Encas
    { id: "st_michel_galette", searchName: "galette st michel saint", name: "La Grande Galette", brand: "St Michel", shop: "Général", family: "Divers", foodType: "custom", kcal: 492, protein: 6, carbs: 67, sugar: 23, fat: 22, unit: "100g", reliability: "complet", nutriScore: "E" },
    { id: "gerble_sable", searchName: "sable germe ble gerble", name: "Sablé Germe de Blé", brand: "Gerblé", shop: "Général", family: "Divers", foodType: "custom", kcal: 447, protein: 10, carbs: 65, sugar: 22, fat: 15, unit: "100g", reliability: "complet", nutriScore: "C" },
    { id: "michel_augustin_cookie", searchName: "cookie chocolat michel augustin", name: "Super Cookie Chocolat", brand: "Michel et Augustin", shop: "Général", family: "Divers", foodType: "custom", kcal: 508, protein: 6.2, carbs: 59, sugar: 35, fat: 27, unit: "100g", reliability: "complet", nutriScore: "E" },
    { id: "bonne_maman_fraise", searchName: "confiture fraise bonne maman", name: "Confiture de Fraises", brand: "Bonne Maman", shop: "Général", family: "Produits sucrés", foodType: "custom", kcal: 241, protein: 0.4, carbs: 59, sugar: 59, fat: 0.1, unit: "100g", reliability: "complet", nutriScore: "D" },
    { id: "andros_compote", searchName: "compote pomme sans sucres andros", name: "Compote Pomme Sans Sucres Ajoutés", brand: "Andros", shop: "Général", family: "Fruits", foodType: "custom", kcal: 55, protein: 0.3, carbs: 12, sugar: 11, fat: 0.2, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "materne_pompotes", searchName: "pompote pomme sans sucres materne", name: "Pom'Potes Sans Sucres Ajoutés", brand: "Materne", shop: "Général", family: "Fruits", foodType: "custom", kcal: 58, protein: 0.3, carbs: 13, sugar: 11, fat: 0.2, unit: "100g", reliability: "complet", nutriScore: "A" },

    // --- VIANDES & POISSONS ---
    { id: "steak_leclerc_5", searchName: "steak hache 5 leclerc repere", name: "Steak haché pur boeuf 5% MG", brand: "Marque Repère", shop: "E.Leclerc", family: "Viandes rouges", foodType: "custom", kcal: 125, protein: 21, carbs: 0, fat: 5, saturatedFat: 2.2, unit: "100g", reliability: "verifie", nutriScore: "A" },
    { id: "steak_charal_5", searchName: "steak hache 5 charal", name: "Steak haché pur boeuf 5% MG", brand: "Charal", shop: "Général", family: "Viandes rouges", foodType: "custom", kcal: 126, protein: 21.5, carbs: 0, fat: 5, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "poulet_fleury", searchName: "blanc poulet roti fleury michon", name: "Blanc de Poulet Rôti", brand: "Fleury Michon", shop: "Général", family: "Viandes blanches", foodType: "custom", kcal: 105, protein: 21, carbs: 0.5, fat: 1.5, unit: "100g", reliability: "complet", nutriScore: "B" },
    { id: "herta_jambon", searchName: "jambon superieur herta sans nitrites", name: "Jambon Supérieur Sans Nitrites", brand: "Herta", shop: "Général", family: "Viandes blanches", foodType: "custom", kcal: 114, protein: 20, carbs: 0.5, fat: 3.5, saturatedFat: 1.3, unit: "100g", reliability: "verifie", nutriScore: "C" },
    { id: "jambon_monique_ranou", searchName: "jambon superieur monique ranou intermarche", name: "Jambon Supérieur", brand: "Monique Ranou", shop: "Intermarché", family: "Viandes blanches", foodType: "custom", kcal: 116, protein: 21, carbs: 0.5, fat: 3.3, unit: "100g", reliability: "complet", nutriScore: "C" },

    // --- LEGUMES (Conserves / Surgelés) ---
    { id: "bonduelle_haricots", searchName: "haricots verts extra fins bonduelle", name: "Haricots Verts Extra Fins", brand: "Bonduelle", shop: "Général", family: "Légumes", foodType: "custom", kcal: 26, protein: 1.8, carbs: 3, sugar: 1, fat: 0.2, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "picard_brocolis", searchName: "brocolis fleurettes picard surgeles", name: "Fleurettes de Brocolis (Surgelé)", brand: "Picard", shop: "Picard", family: "Légumes", foodType: "custom", kcal: 32, protein: 3, carbs: 2.5, sugar: 1.5, fat: 0.6, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "thiriet_julienne", searchName: "julienne legumes thiriet", name: "Julienne de Légumes (Surgelé)", brand: "Thiriet", shop: "Thiriet", family: "Légumes", foodType: "custom", kcal: 30, protein: 1.2, carbs: 4.5, sugar: 3.5, fat: 0.3, unit: "100g", reliability: "complet", nutriScore: "A" },

    // --- COMPLEMENTS ---
    { id: "f_whey", searchName: "whey isolate nutripure", name: "Whey Isolate", brand: "Nutripure", shop: "En ligne", family: "Compléments", foodType: "custom", kcal: 374, protein: 94, carbs: 1.2, sugar: 1, fat: 0.4, unit: "100g", reliability: "verifie" },
    { id: "whey_myprotein", searchName: "whey isolate myprotein impact", name: "Impact Whey Isolate", brand: "MyProtein", shop: "En ligne", family: "Compléments", foodType: "custom", kcal: 373, protein: 90, carbs: 2.5, sugar: 1.5, fat: 0.3, unit: "100g", reliability: "complet" },
    { id: "whey_foodspring", searchName: "whey protein foodspring", name: "Whey Protein", brand: "Foodspring", shop: "En ligne", family: "Compléments", foodType: "custom", kcal: 395, protein: 80, carbs: 4.9, sugar: 3.8, fat: 5.4, unit: "100g", reliability: "complet" },
    { id: "whey_on", searchName: "gold standard whey optimum nutrition", name: "Gold Standard 100% Whey", brand: "Optimum Nutrition", shop: "En ligne", family: "Compléments", foodType: "custom", kcal: 374, protein: 78, carbs: 4.3, sugar: 3.8, fat: 3.3, unit: "100g", reliability: "complet" },
    { id: "whey_prozis", searchName: "whey prime prozis", name: "Whey Prime", brand: "Prozis", shop: "En ligne", family: "Compléments", foodType: "custom", kcal: 392, protein: 84, carbs: 3.7, sugar: 1.8, fat: 4.5, unit: "100g", reliability: "complet" },
    { id: "bulk_whey", searchName: "pure whey protein bulk", name: "Pure Whey Protein", brand: "Bulk", shop: "En ligne", family: "Compléments", foodType: "custom", kcal: 396, protein: 77, carbs: 5.2, sugar: 5.2, fat: 7, unit: "100g", reliability: "complet" },

    // --- DISTRIBUTEURS / MDD SUPP. ---
    { id: "saumon_auchan", searchName: "pave saumon auchan", name: "Pavé de Saumon", brand: "Auchan", shop: "Auchan", family: "Poissons gras", foodType: "custom", kcal: 210, protein: 20, carbs: 0, fat: 14.5, unit: "100g", reliability: "complet", nutriScore: "C" },
    { id: "pates_u", searchName: "coquillettes u", name: "Coquillettes", brand: "Système U", shop: "Système U", family: "Féculents et céréales", foodType: "custom", kcal: 358, protein: 12, carbs: 71, sugar: 3, fat: 1.5, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "amandes_casino", searchName: "amandes decortiquees casino", name: "Amandes Décortiquées", brand: "Casino", shop: "Casino", family: "Oléagineux et graines", foodType: "custom", kcal: 618, protein: 21, carbs: 6.9, fat: 53, unit: "100g", reliability: "complet", nutriScore: "B" },
    { id: "lentilles_netto", searchName: "lentilles prepares netto", name: "Lentilles Préparées", brand: "Netto", shop: "Netto", family: "Légumineuses", foodType: "custom", kcal: 88, protein: 5.3, carbs: 12.5, fat: 0.5, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "salade_grandfrais", searchName: "mache grand frais", name: "Mâche Prête à l'emploi", brand: "Grand Frais", shop: "Grand Frais", family: "Légumes", foodType: "custom", kcal: 18, protein: 2, carbs: 1, fat: 0.4, unit: "100g", reliability: "complet", nutriScore: "A" },
    { id: "puree_monoprix", searchName: "puree amande monoprix bio", name: "Purée d'Amande Complète", brand: "Monoprix", shop: "Monoprix", family: "Matières grasses", foodType: "custom", kcal: 636, protein: 24, carbs: 5, fat: 55, unit: "100g", reliability: "complet", labels: ["Bio"], nutriScore: "C" },
    { id: "galette_franprix", searchName: "galette riz franprix", name: "Galettes de Riz Nature", brand: "Franprix", shop: "Franprix", family: "Pains et assimilés", foodType: "custom", kcal: 382, protein: 8, carbs: 83, fat: 1.8, unit: "100g", reliability: "complet", nutriScore: "B" }
  ];

  const content = "import { Food } from '../types';\n\nexport const comprehensiveFoodsDB: Food[] = " + JSON.stringify([...genericFoods, ...brandFoods], null, 2) + ";\n";

  fs.writeFileSync('src/data/foodsDB.ts', content);
};

generateFoods();
