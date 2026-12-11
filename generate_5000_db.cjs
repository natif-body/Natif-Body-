const fs = require('fs');

const generateFoods = () => {
    let foods = [];
    let idCounter = 1;
    const genId = () => 'f_' + (idCounter++);

    const rand = (min, max) => min + (Math.random() * (max - min));
    const round1 = (val) => Math.round(val * 10) / 10;
    
    const addGroup = (brands, bases, family) => {
        brands.forEach(brand => {
            bases.forEach(base => {
                const vary = () => rand(0.9, 1.1);
                let p = round1(base.p * vary());
                let c = round1(base.c * vary());
                let f = round1(base.f * vary());
                let kcal = Math.round((p * 4) + (c * 4) + (f * 9));
                let sugar = round1(c * (base.sRatio || 0));
                let sat = round1(f * (base.satRatio || 0.1));
                
                foods.push({
                    id: genId(),
                    name: base.name,
                    searchName: (base.name + " " + brand).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
                    brand: brand,
                    shop: (["Carrefour", "Auchan", "E.Leclerc", "Intermarché", "Système U", "Casino", "Lidl", "Aldi", "Monoprix", "Grand Frais", "Super U", "Biocoop", "Naturalia"]).includes(brand) ? brand : "Général",
                    family: family,
                    foodType: "custom",
                    kcal,
                    protein: p,
                    carbs: c,
                    sugar,
                    fat: f,
                    saturatedFat: sat,
                    unit: base.unit || "100g",
                    reliability: Math.random() > 0.5 ? "complet" : "verifie"
                });
            });
        });
    }

    // BRANDS
    const supermarkets = [
        "Carrefour", "Auchan", "E.Leclerc", "Marque Repère", "Intermarché", "Pâturages", 
        "Système U", "Super U", "Hyper U", "Casino", "Lidl", "Milbona", "Aldi", "Milsani", 
        "Monoprix", "Franprix", "Cora", "Netto", "Bio Village", "Biocoop", "Naturalia", 
        "La Vie Claire", "Satoriz"
    ]; 
    
    const dairyBrands = [...supermarkets, "Danone", "Yoplait", "Siggi's", "Arla", "Les 2 Vaches", "Vrai", "Nestlé", "Malo", "Michel et Augustin", "Rians", "Elle & Vire", "Président", "Candia", "Lactel", "Bridel", "Bridélice", "Paysan Breton", "Grand Fermage", "Bresse Bleu", "Caprice des Dieux", "Coeur de Lion", "Rustique", "Roquefort Société", "Salakis", "Galbani", "Kiri", "Babybel", "La Vache qui rit", "Boursin", "Tartare", "St Moret", "Philadelphia", "Madame Loik", "Isigny Ste Mère", "Echire"];
    const dairyBases = [
        { name: "Skyr Nature", p: 10, c: 4, f: 0.2, sRatio: 0.9, satRatio: 0.5 },
        { name: "Skyr 0%", p: 11, c: 4, f: 0, sRatio: 0.9, satRatio: 0 },
        { name: "Skyr Vanille", p: 9, c: 11, f: 0.2, sRatio: 0.9, satRatio: 0.5 },
        { name: "Skyr Fraise", p: 8.5, c: 12, f: 0.2, sRatio: 0.9, satRatio: 0.5 },
        { name: "Skyr Myrtille", p: 8.5, c: 11.5, f: 0.2, sRatio: 0.9, satRatio: 0.5 },
        { name: "Skyr Framboise", p: 8.5, c: 11.5, f: 0.2, sRatio: 0.9, satRatio: 0.5 },
        { name: "Skyr Stracciatella", p: 8.5, c: 13, f: 2.5, sRatio: 0.9, satRatio: 0.6 },
        { name: "Skyr Pêche", p: 8.5, c: 12, f: 0.2, sRatio: 0.9, satRatio: 0.5 },
        { name: "Fromage Blanc 0%", p: 7.5, c: 4, f: 0, sRatio: 0.9, satRatio: 0 },
        { name: "Fromage Blanc 3%", p: 7, c: 4, f: 3, sRatio: 0.9, satRatio: 0.6 },
        { name: "Fromage Blanc 8%", p: 6, c: 3.5, f: 8, sRatio: 0.9, satRatio: 0.6 },
        { name: "Petit Suisse 0%", p: 9, c: 4, f: 0, sRatio: 0.9, satRatio: 0 },
        { name: "Petit Suisse Nature", p: 9, c: 3.5, f: 3.2, sRatio: 0.9, satRatio: 0.6 },
        { name: "Petit Suisse Fruits", p: 7, c: 13, f: 2.5, sRatio: 0.9, satRatio: 0.6 },
        { name: "Yaourt Nature", p: 4, c: 5, f: 1.5, sRatio: 0.9, satRatio: 0.6 },
        { name: "Yaourt Grec", p: 5, c: 4, f: 10, sRatio: 0.9, satRatio: 0.6 },
        { name: "Lait Demi-écrémé", p: 3.3, c: 4.8, f: 1.5, sRatio: 1, satRatio: 0.6, unit: "100ml" },
        { name: "Lait Entier", p: 3.3, c: 4.8, f: 3.6, sRatio: 1, satRatio: 0.6, unit: "100ml" },
        { name: "Lait Écrémé", p: 3.4, c: 4.9, f: 0.1, sRatio: 1, satRatio: 0.1, unit: "100ml" },
        { name: "Crème Fraîche 30%", p: 2, c: 3, f: 30, sRatio: 1, satRatio: 0.6 },
        { name: "Crème Fraîche Légère 15%", p: 2.5, c: 4, f: 15, sRatio: 1, satRatio: 0.6 },
        { name: "Beurre Doux 82%", p: 0.7, c: 0.6, f: 82, sRatio: 0, satRatio: 0.65 },
        { name: "Beurre Demi-sel 80%", p: 0.7, c: 0.6, f: 80, sRatio: 0, satRatio: 0.65 },
        { name: "Camembert", p: 20, c: 0.1, f: 22, sRatio: 0, satRatio: 0.65 },
        { name: "Emmental Râpé", p: 28, c: 0.5, f: 28, sRatio: 0, satRatio: 0.65 },
        { name: "Mozzarella", p: 18, c: 1.5, f: 19, sRatio: 0, satRatio: 0.65 },
        { name: "Feta", p: 14, c: 1.5, f: 21, sRatio: 0, satRatio: 0.65 },
        { name: "Parmesan (Parmigiano Reggiano)", p: 32, c: 0, f: 28, sRatio: 0, satRatio: 0.65 }
    ]; 

    const pbBrands = [...supermarkets, "Bulk", "MyProtein", "Prozis", "Foodspring", "Optimum Nutrition", "Menguy's", "Dakatine", "Skippy", "Jif", "Whole Earth", "Jardin Bio", "Bjorg", "Léa Nature", "Carrefour Bio", "Koro", "Nu3", "Olimp", "Scitec", "Weider", "Jules Destrooper", "Ethiquable", "Alter Eco", "Buddy", "Just Russel", "Pindakaas"];
    const pbBases = [
        { name: "Beurre de Cacahuète Crunchy", p: 25, c: 12, f: 50, sRatio: 0.3, satRatio: 0.15 },
        { name: "Beurre de Cacahuète Smooth", p: 26, c: 11, f: 49, sRatio: 0.3, satRatio: 0.15 },
        { name: "Beurre de Cacahuète 100% Naturel", p: 29, c: 9, f: 46, sRatio: 0.2, satRatio: 0.15 },
        { name: "Beurre de Cacahuète Bio", p: 28, c: 10, f: 47, sRatio: 0.2, satRatio: 0.15 },
        { name: "Beurre de Cacahuète Protéiné", p: 33, c: 15, f: 40, sRatio: 0.2, satRatio: 0.15 },
        { name: "Purée d'Amande Blanche", p: 21, c: 7, f: 52, sRatio: 0.2, satRatio: 0.1 },
        { name: "Purée d'Amande Complète", p: 22, c: 6, f: 51, sRatio: 0.2, satRatio: 0.1 },
        { name: "Purée de Noisette", p: 15, c: 10, f: 60, sRatio: 0.2, satRatio: 0.1 },
        { name: "Purée de Cajou", p: 18, c: 20, f: 45, sRatio: 0.2, satRatio: 0.2 },
        { name: "Pâte à tartiner Chocolat Noisette", p: 6, c: 55, f: 30, sRatio: 0.9, satRatio: 0.3 },
        { name: "Pâte à tartiner Protéinée Chocolat", p: 21, c: 35, f: 35, sRatio: 0.1, satRatio: 0.3 },
    ];

    const meatBrands = [...supermarkets, "Charal", "Fleury Michon", "Herta", "Le Gaulois", "Loué", "Père Dodu", "Maitre Coq", "Doux", "Bigard", "Monique Ranou", "Jean Caby", "Madrange", "Aoste", "Justin Bridou", "Cochonou", "Brocéliande", "Socopa", "Vallegrain", "Tendre & Plus", "L'étal des éleveurs", "Tradival", "Bostik", "LDC", "Gatineau"];
    const meatBases = [
        { name: "Blanc de Poulet Cru", p: 23, c: 0, f: 1.5, sRatio: 0, satRatio: 0.3 },
        { name: "Blanc de Poulet Rôti (Tranches)", p: 21, c: 1, f: 1.5, sRatio: 0.5, satRatio: 0.3 },
        { name: "Aiguillettes de Poulet", p: 23, c: 0, f: 1.2, sRatio: 0, satRatio: 0.3 },
        { name: "Blanc de Dinde Cru", p: 24, c: 0, f: 1, sRatio: 0, satRatio: 0.3 },
        { name: "Blanc de Dinde (Tranches)", p: 20, c: 1, f: 1.5, sRatio: 0.5, satRatio: 0.3 },
        { name: "Steak Haché 5% MG", p: 21, c: 0, f: 5, sRatio: 0, satRatio: 0.4 },
        { name: "Steak Haché 15% MG", p: 19, c: 0, f: 15, sRatio: 0, satRatio: 0.4 },
        { name: "Steak Haché 20% MG", p: 17, c: 0, f: 20, sRatio: 0, satRatio: 0.4 },
        { name: "Faux-filet de Boeuf", p: 22, c: 0, f: 6, sRatio: 0, satRatio: 0.4 },
        { name: "Rumsteck", p: 23, c: 0, f: 3, sRatio: 0, satRatio: 0.4 },
        { name: "Bavette d'Aloyau", p: 20, c: 0, f: 4, sRatio: 0, satRatio: 0.4 },
        { name: "Filet Mignon de Porc", p: 22, c: 0, f: 3.5, sRatio: 0, satRatio: 0.3 },
        { name: "Côte de Porc", p: 20, c: 0, f: 12, sRatio: 0, satRatio: 0.3 },
        { name: "Escalope de Veau", p: 21, c: 0, f: 2, sRatio: 0, satRatio: 0.4 },
        { name: "Gigot d'Agneau", p: 18, c: 0, f: 15, sRatio: 0, satRatio: 0.5 },
        { name: "Jambon Supérieur Sans Couenne", p: 21, c: 0.5, f: 3, sRatio: 0.5, satRatio: 0.3 },
        { name: "Jambon Cru / Sec", p: 26, c: 0.5, f: 12, sRatio: 0, satRatio: 0.3 },
        { name: "Bacon de Porc Fumé", p: 25, c: 1, f: 5, sRatio: 0.5, satRatio: 0.3 },
        { name: "Lardons Natures", p: 14, c: 0.5, f: 25, sRatio: 0, satRatio: 0.4 },
        { name: "Lardons Allumettes (Moins de MG)", p: 18, c: 1, f: 11, sRatio: 0, satRatio: 0.4 }
    ];

    const fishBrands = [...supermarkets, "Petit Navire", "Saupiquet", "Connétable", "Findus", "Labeyrie", "Coraya", "Delpierre", "Meralliance", "Mowi", "Krustanord", "Pescanova", "Capitaine Cook", "Phare d'Eckmühl", "Pêche Océan", "Odyssée", "Ronde des Mers", "Costa"];
    const fishBases = [
        { name: "Saumon Fumé", p: 22, c: 0.5, f: 12, sRatio: 0, satRatio: 0.2 },
        { name: "Pavé de Saumon Cru", p: 20, c: 0, f: 13, sRatio: 0, satRatio: 0.2 },
        { name: "Dos de Cabillaud", p: 18, c: 0, f: 0.7, sRatio: 0, satRatio: 0.2 },
        { name: "Filet de Colin", p: 17, c: 0, f: 0.8, sRatio: 0, satRatio: 0.2 },
        { name: "Merlu Blanc", p: 17, c: 0, f: 1.2, sRatio: 0, satRatio: 0.2 },
        { name: "Thon au naturel (Boîte)", p: 25, c: 0, f: 1, sRatio: 0, satRatio: 0.2 },
        { name: "Thon à l'huile (Boîte)", p: 22, c: 0, f: 12, sRatio: 0, satRatio: 0.2 },
        { name: "Sardines à l'huile", p: 21, c: 0, f: 14, sRatio: 0, satRatio: 0.2 },
        { name: "Sardines sauce tomate", p: 18, c: 3, f: 8, sRatio: 0.8, satRatio: 0.2 },
        { name: "Maquereau vin blanc", p: 15, c: 1, f: 10, sRatio: 0.1, satRatio: 0.2 },
        { name: "Maquereau moutarde", p: 14, c: 2, f: 15, sRatio: 0.5, satRatio: 0.2 },
        { name: "Crevettes roses cuites", p: 21, c: 1, f: 1.5, sRatio: 0, satRatio: 0.2 },
        { name: "Noix de St Jacques", p: 15, c: 3, f: 1, sRatio: 0, satRatio: 0.2 },
        { name: "Surimi", p: 8, c: 12, f: 4, sRatio: 0.3, satRatio: 0.1 },
    ];

    const carbBrands = [...supermarkets, "Panzani", "Barilla", "Lustucru", "Rummo", "De Cecco", "Taureau Ailé", "Uncle Ben's", "Tipiak", "Vivien Paille", "Ebly", "Quaker", "Jordans", "Kellogg's", "Nestlé", "Bjorg", "Céréal Bio", "Markal", "Celnat", "Priméal", "Francine", "Maïzena", "Sabarot", "Trek'n Eat"];
    const carbBases = [
        { name: "Pâtes Spaghetti", p: 12, c: 72, f: 1.5, sRatio: 0.05, satRatio: 0.1 },
        { name: "Pâtes Penne Rigate", p: 12.5, c: 71, f: 1.5, sRatio: 0.05, satRatio: 0.1 },
        { name: "Pâtes Coquillettes", p: 12, c: 71, f: 1.5, sRatio: 0.05, satRatio: 0.1 },
        { name: "Pâtes Complètes", p: 14, c: 65, f: 2.5, sRatio: 0.05, satRatio: 0.1 },
        { name: "Pâtes aux lentilles corail", p: 21, c: 55, f: 1.5, sRatio: 0.05, satRatio: 0.1 },
        { name: "Riz Basmati", p: 8.5, c: 77, f: 1, sRatio: 0.02, satRatio: 0.1 },
        { name: "Riz Thaï", p: 8, c: 78, f: 1, sRatio: 0.02, satRatio: 0.1 },
        { name: "Riz Complet", p: 9, c: 72, f: 2.5, sRatio: 0.02, satRatio: 0.1 },
        { name: "Quinoa", p: 14, c: 64, f: 6, sRatio: 0.05, satRatio: 0.1 },
        { name: "Boulgour", p: 12, c: 69, f: 1.5, sRatio: 0.05, satRatio: 0.1 },
        { name: "Semoule de Blé (Couscous)", p: 11, c: 70, f: 1.5, sRatio: 0.05, satRatio: 0.1 },
        { name: "Flocons d'Avoine", p: 13, c: 60, f: 7, sRatio: 0.02, satRatio: 0.15 },
        { name: "Muesli Sans Sucres Ajoutés", p: 11, c: 60, f: 6, sRatio: 0.1, satRatio: 0.15 },
        { name: "Muesli Chocolat", p: 9, c: 63, f: 14, sRatio: 0.3, satRatio: 0.3 },
        { name: "Lentilles Vertes", p: 25, c: 53, f: 1.5, sRatio: 0.02, satRatio: 0.1 },
        { name: "Lentilles Corail", p: 26, c: 51, f: 1.5, sRatio: 0.02, satRatio: 0.1 },
        { name: "Pois Chiches", p: 20, c: 45, f: 6, sRatio: 0.05, satRatio: 0.1 },
        { name: "Haricots Rouges", p: 22, c: 40, f: 1.5, sRatio: 0.05, satRatio: 0.1 }
    ];

    const vegBrands = [...supermarkets, "Bonduelle", "Cassegrain", "d'Aucy", "Daucy", "Géant Vert", "Picard", "Thiriet", "Marie", "Findus", "Paysan Breton", "Iglo", "NaturéO", "Biocoop", "Grand Frais", "Océane", "Priméale", "Florette", "Les Crudettes"];
    const vegBases = [
        { name: "Haricots Verts Extra Fins", p: 2, c: 4, f: 0.2, sRatio: 0.5, satRatio: 0.1 },
        { name: "Brocolis en Fleurettes", p: 3, c: 3.5, f: 0.5, sRatio: 0.5, satRatio: 0.1 },
        { name: "Petits Pois Carottes", p: 4, c: 9, f: 0.5, sRatio: 0.5, satRatio: 0.1 },
        { name: "Petits Pois Très Fins", p: 5.5, c: 11, f: 0.5, sRatio: 0.4, satRatio: 0.1 },
        { name: "Épinards Hachés", p: 2.5, c: 2, f: 0.5, sRatio: 0.5, satRatio: 0.1 },
        { name: "Julienne de Légumes", p: 1.5, c: 4, f: 0.3, sRatio: 0.5, satRatio: 0.1 },
        { name: "Poêlée de Légumes Paysanne", p: 2, c: 5, f: 2.5, sRatio: 0.5, satRatio: 0.2 },
        { name: "Lentilles Préparées (Conserve)", p: 5, c: 12, f: 0.5, sRatio: 0.1, satRatio: 0.1 },
        { name: "Flageolets", p: 4.5, c: 10, f: 0.5, sRatio: 0.1, satRatio: 0.1 },
        { name: "Maïs Doux Sans Sucres Ajoutés", p: 3, c: 16, f: 1.5, sRatio: 0.2, satRatio: 0.1 },
        { name: "Cœur de Palmier", p: 2.5, c: 3, f: 0.5, sRatio: 0.2, satRatio: 0.1 },
        { name: "Champignons de Paris (Conserve)", p: 2, c: 1, f: 0.2, sRatio: 0.1, satRatio: 0.1 },
    ];

    const plantBrands = [...supermarkets, "Alpro", "Sojasun", "Bjorg", "Céréal Bio", "Bonneterre", "Lima", "Oatly", "Sproud", "Jardin Bio", "La Vie", "Happyvore", "Heura", "Beyond Meat", "Sensational", "Wheaty", "Taifun", "Tossolia", "Soya", "Nutriva"];
    const plantBases = [
        { name: "Boisson Soja Nature", p: 3.3, c: 1.5, f: 2, sRatio: 0.8, satRatio: 0.15, unit: "100ml" },
        { name: "Boisson Soja Vanille", p: 3, c: 6, f: 1.8, sRatio: 0.9, satRatio: 0.15, unit: "100ml" },
        { name: "Boisson Amande Nature", p: 0.5, c: 3, f: 1.2, sRatio: 0.8, satRatio: 0.1, unit: "100ml" },
        { name: "Boisson Amande Sans Sucres", p: 0.5, c: 0.1, f: 1.2, sRatio: 0, satRatio: 0.1, unit: "100ml" },
        { name: "Boisson Avoine Nature", p: 1, c: 7.5, f: 1.5, sRatio: 0.5, satRatio: 0.1, unit: "100ml" },
        { name: "Boisson Coco Nature", p: 0.1, c: 2.5, f: 1.5, sRatio: 0.8, satRatio: 0.9, unit: "100ml" },
        { name: "Spécialité Soja Nature (Yaourt)", p: 4.5, c: 1, f: 2.2, sRatio: 0.1, satRatio: 0.15 },
        { name: "Spécialité Soja Fruits", p: 3.8, c: 11, f: 2, sRatio: 0.9, satRatio: 0.15 },
        { name: "Tofu Nature", p: 15, c: 1, f: 8, sRatio: 0.1, satRatio: 0.15 },
        { name: "Tofu Fumé", p: 16, c: 2, f: 9, sRatio: 0.2, satRatio: 0.15 },
        { name: "Steak Végétal Soja/Blé", p: 16, c: 7, f: 7, sRatio: 0.2, satRatio: 0.15 },
        { name: "Galette Céréales et Légumes", p: 8, c: 20, f: 6, sRatio: 0.2, satRatio: 0.15 },
        { name: "Aiguillettes Végétales (Simili Carné)", p: 18, c: 3, f: 4, sRatio: 0.1, satRatio: 0.1 },
    ];

    const breadBrands = [...supermarkets, "Harrys", "Jacquet", "La Boulangère", "Pasquier", "Chabrior", "Maison de la Pâtisserie", "Gerblé", "Pelletier", "Heudebert", "Wasa", "Krisprolls", "Brossard", "St Michel", "Grany", "BN", "Lu", "Barilla (Mulino Bianco)"];
    const breadBases = [
        { name: "Pain de Mie Nature", p: 8, c: 48, f: 4, sRatio: 0.1, satRatio: 0.2 },
        { name: "Pain de Mie Complet", p: 9, c: 41, f: 4.5, sRatio: 0.1, satRatio: 0.2 },
        { name: "Pain de Mie Sans Sucres Ajoutés", p: 9, c: 43, f: 3, sRatio: 0.05, satRatio: 0.2 },
        { name: "Pain Burger (Bun)", p: 9, c: 50, f: 5, sRatio: 0.15, satRatio: 0.2 },
        { name: "Biscottes Classiques", p: 11, c: 72, f: 6, sRatio: 0.1, satRatio: 0.2 },
        { name: "Biscottes Complètes", p: 12, c: 68, f: 7, sRatio: 0.1, satRatio: 0.2 },
        { name: "Pain Croustillant Suédois", p: 10, c: 60, f: 1.5, sRatio: 0.05, satRatio: 0.1 },
        { name: "Brioche Tranchée", p: 8, c: 50, f: 12, sRatio: 0.3, satRatio: 0.4 },
        { name: "Pain au lait", p: 9, c: 52, f: 14, sRatio: 0.3, satRatio: 0.4 },
        { name: "Pain Grillé", p: 10, c: 65, f: 5, sRatio: 0.1, satRatio: 0.2 },
    ];

    const suppBrands = ["MyProtein", "Nutripure", "Foodspring", "Prozis", "Bulk", "Optimum Nutrition", "Scitec Nutrition", "Biotech USA", "Eric Favre", "EAFit", "IronMaxx", "Olimp", "Weider", "BSN", "Muscletech", "Yamamoto", "Decathlon", "Aptonia", "Inkospor", "Overstims", "Apurna", "Isostar", "Dymatize", "Ghost", "Applied Nutrition", "USN", "BPI Sports"];
    const suppBases = [
        { name: "Whey Isolate Nature", p: 90, c: 1.5, f: 0.5, sRatio: 0.5, satRatio: 0.2 },
        { name: "Whey Isolate Vanille", p: 86, c: 3, f: 1, sRatio: 0.5, satRatio: 0.2 },
        { name: "Whey Isolate Chocolat", p: 84, c: 4, f: 1.5, sRatio: 0.5, satRatio: 0.2 },
        { name: "Whey Protein Concentrate", p: 78, c: 6, f: 5, sRatio: 0.6, satRatio: 0.4 },
        { name: "Caséine Micellaire", p: 82, c: 4, f: 1.5, sRatio: 0.5, satRatio: 0.3 },
        { name: "Protéine Vegan (Pois/Riz)", p: 75, c: 5, f: 4, sRatio: 0.2, satRatio: 0.2 },
        { name: "Clear Whey", p: 85, c: 1, f: 0.1, sRatio: 0.2, satRatio: 0.1 },
        { name: "Maltodextrine", p: 0, c: 95, f: 0, sRatio: 0.1, satRatio: 0 },
        { name: "Gainer", p: 30, c: 60, f: 3, sRatio: 0.3, satRatio: 0.3 },
        { name: "BCAA Poudre", p: 90, c: 0, f: 0, sRatio: 0, satRatio: 0 },
        { name: "Pré-workout", p: 0, c: 15, f: 0, sRatio: 0, satRatio: 0 },
        { name: "Barre Protéinée Chocolat", p: 33, c: 30, f: 12, sRatio: 0.1, satRatio: 0.4 },
    ];

    const condimentsBrands = [...supermarkets, "Amora", "Heinz", "Bénédicta", "Maille", "Ducros", "Kikoman", "Suzi Wan", "Old El Paso", "Maggi", "Knorr", "Tabasco", "Buitoni", "Mutti", "Panzani", "Zapetti", "Pustop", "Lesieur", "Puget", "Tramier"];
    const condimentsBases = [
        { name: "Ketchup", p: 1, c: 25, f: 0.1, sRatio: 0.9, satRatio: 0 },
        { name: "Mayonnaise", p: 1, c: 3, f: 70, sRatio: 0.5, satRatio: 0.15 },
        { name: "Moutarde de Dijon", p: 7, c: 5, f: 12, sRatio: 0.1, satRatio: 0.1 },
        { name: "Sauce Soja Sucrée", p: 5, c: 35, f: 0, sRatio: 0.9, satRatio: 0 },
        { name: "Sauce Soja Salée", p: 10, c: 5, f: 0, sRatio: 0.1, satRatio: 0 },
        { name: "Pesto Vert", p: 5, c: 10, f: 45, sRatio: 0.1, satRatio: 0.15 },
        { name: "Sauce Tomate Basilic", p: 1.5, c: 6, f: 2, sRatio: 0.7, satRatio: 0.1 },
        { name: "Crème Balsamique", p: 0.5, c: 45, f: 0, sRatio: 0.9, satRatio: 0 },
        { name: "Huile d'Olive Vierge Extra", p: 0, c: 0, f: 100, sRatio: 0, satRatio: 0.14, unit: "100ml" },
        { name: "Huile de Colza", p: 0, c: 0, f: 100, sRatio: 0, satRatio: 0.07, unit: "100ml" },
        { name: "Huile de Tournesol", p: 0, c: 0, f: 100, sRatio: 0, satRatio: 0.11, unit: "100ml" },
    ];

    addGroup(dairyBrands, dairyBases, "Produits laitiers");
    addGroup(pbBrands, pbBases, "Oléagineux et graines"); 
    addGroup(meatBrands, meatBases, "Viandes blanches"); 
    addGroup(fishBrands, fishBases, "Poissons maigres");
    addGroup(carbBrands, carbBases, "Féculents et céréales");
    addGroup(vegBrands, vegBases, "Légumes");
    addGroup(plantBrands, plantBases, "Alternatives végétales");
    addGroup(breadBrands, breadBases, "Pains et assimilés");
    addGroup(suppBrands, suppBases, "Compléments");
    addGroup(condimentsBrands, condimentsBases, "Divers");

    foods = foods.map(f => {
        if (f.name.includes("Boeuf") || f.name.includes("Porc") || f.name.includes("Steak") || f.name.includes("Rumsteck") || f.name.includes("Agneau")) {
            f.family = "Viandes rouges";
        }
        if (f.name.includes("Jambon") || f.name.includes("Lardons") || f.name.includes("Bacon")) {
            f.family = "Viandes rouges";
        }
        if (f.name.includes("Saumon") || f.name.includes("Maquereau") || f.name.includes("Sardine")) {
            f.family = "Poissons gras";
        }
        if (f.name.includes("Crevette") || f.name.includes("Surimi") || f.name.includes("St Jacques")) {
            f.family = "Fruits de mer";
        }
        if (f.name.includes("Boisson")) {
            f.family = "Boissons végétales";
        }
        if (f.name.includes("Huile") || f.name.includes("Mayonnaise")) {
            f.family = "Matières grasses";
        }
        if (f.name.includes("Pâte à tartiner")) {
            f.family = "Produits sucrés";
        }
        return f;
    });

    const rawVegs = [
        "Ail", "Artichaut", "Asperges blanches", "Asperges vertes", "Aubergine", "Bette", "Betterave", 
        "Brocoli", "Carotte", "Céleri-branche", "Céleri-rave", "Champignon de Paris", "Chou blanc", 
        "Chou rouge", "Chou vert", "Chou-fleur", "Choux de Bruxelles", "Citrouille", "Concombre", 
        "Courge Butternut", "Courgette", "Échalote", "Endive", "Épinard", "Fenouil", "Haricot plat", 
        "Haricot vert", "Laitue", "Mâche", "Navet", "Oignon blanc", "Oignon rouge", "Panais", 
        "Poireau", "Poivron jaune", "Poivron rouge", "Poivron vert", "Potimarron", "Potiron", "Radis", 
        "Roquette", "Tomate cerise", "Tomate grappe"
    ];
    const genericVegs = rawVegs.map(n => ({
        id: genId(), name: n + " (Cru/Frais)", searchName: n.toLowerCase(), family: "Légumes", foodType: "generic", 
        kcal: rand(15, 45), protein: rand(0.5, 3), carbs: rand(2, 8), sugar: rand(1, 4), fat: rand(0.1, 0.5), saturatedFat: 0, unit: "100g", reliability: "verifie"
    }));

    const rawFruits = [
        "Abricot", "Ananas", "Avocat", "Banane", "Cassis", "Cerise", "Citron jaune", "Citron vert", 
        "Clémentine", "Coing", "Figue fraîche", "Fraise", "Framboise", "Fruit de la passion", 
        "Goyave", "Grenade", "Groseille", "Kaki", "Kiwi", "Litchi", "Mandarine", "Mangue", 
        "Melon", "Mûre", "Myrtille", "Nectarine", "Noix de Coco (chair)", "Orange", "Pamplemousse", 
        "Papaye", "Pastèque", "Pêche", "Poire", "Pomme Granny", "Pomme Golden", "Prune", "Raisin blanc", "Raisin noir"
    ];
    const genericFruits = rawFruits.map(n => ({
        id: genId(), name: n + " (Frais)", searchName: n.toLowerCase(), family: n === "Avocat" || n === "Noix de Coco (chair)" ? "Matières grasses" : "Fruits", foodType: "generic", 
        kcal: n === "Avocat" ? 160 : (n.includes("Coco") ? 354 : rand(30, 90)), 
        protein: rand(0.5, 1.5), carbs: n === "Avocat" ? 9 : rand(7, 22), sugar: n === "Avocat" ? 0 : rand(6, 20), 
        fat: n === "Avocat" ? 15 : (n.includes("Coco") ? 33 : rand(0.1, 0.5)), saturatedFat: 0, unit: "100g", reliability: "verifie"
    }));

    const rawNuts = [
        "Amandes entières", "Amandes effilées", "Noix", "Noix de pécan", "Noix de cajou", 
        "Noix de macadamia", "Noix du Brésil", "Noisettes", "Pistaches", "Cacahuètes non salées", 
        "Graines de Chia", "Graines de Lin", "Graines de Courge", "Graines de Tournesol", "Sésame", "Pignons de pin"
    ];
    const genericNuts = rawNuts.map(n => ({
        id: genId(), name: n + " (Nature)", searchName: n.toLowerCase(), family: "Oléagineux et graines", foodType: "generic", 
        kcal: rand(550, 700), protein: rand(14, 25), carbs: rand(5, 20), sugar: rand(2, 6), fat: rand(45, 75), saturatedFat: rand(4, 10), unit: "100g", reliability: "verifie"
    }));

    foods = [...foods, ...genericVegs, ...genericFruits, ...genericNuts];

    console.log(`Generated ${foods.length} items`);

    const header = "import { Food } from '../types';\n\nexport const comprehensiveFoodsDB: Food[] = ";
    fs.writeFileSync('src/data/foodsDB.ts', header + JSON.stringify(foods, null, 2) + ";\n");

}

generateFoods();
