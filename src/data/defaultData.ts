import { Food, PrepMyMeal, MealPlanConfig, Supplement, UserSettings, User, CoachAlert, HistoryLog, Message, ChangeRequest, Notification, License, Subscription, CheckIn } from '../types';

export const mockUsers: User[] = [
  { id: 'u_admin_1', role: 'admin', name: 'Admin Natif', email: 'admin@nutricoaching.com', organizationId: 'org_1' },
  { id: 'u_coach_1', role: 'coach', name: 'Nicolas Coach', email: 'nicolas@nutricoaching.com', organizationId: 'org_1' },
  { id: 'u_client_thomas', role: 'client', name: 'Thomas', email: 'thomas@example.com', coachId: 'u_coach_1', objective: 'sèche', objectiveDetails: 'Atteindre environ 12 % de masse grasse', sportQuestionnaireStatus: 'disponible', nutritionQuestionnaireStatus: 'disponible', sportProgramStatus: 'disponible' },
  { 
    id: 'u_client_1', 
    role: 'client', 
    name: 'Victor', 
    email: 'victor@example.com', 
    coachId: 'u_coach_1', 
    publicCoachNote: 'Cette semaine on ne change rien. Continue exactement comme ça, la perte est parfaite.', 
    privateCoachNote: 'Surveiller la faim ce week-end, risque de craquage selon le dernier check-in.', 
    sportQuestionnaireStatus: 'disponible', 
    nutritionQuestionnaireStatus: 'disponible', 
    sportProgramStatus: 'disponible',
    settings: {
      weightKg: 86,
      heightCm: 182,
      bodyFatPercent: 14.5,
      dietIntensity: 'maintien_strict',
      baseKcal: 3010,
      proteinTarget: 190,
      carbsTarget: 370,
      fatsTarget: 85,
      trainingDaysPerWeek: 4,
      permissionMode: 'semi',
      allowedFoodIds: [
        'f_avoine',
        'f_fruits_rouges',
        'f_bjorg',
        'f_banane',
        'f_pain_seigle',
        'f_galettes_riz',
        'f_gainer',
        'f_beurre_cacahuetes',
        'f_skyr',
        'f_soupe',
        'f_huile_olive'
      ],
      allowedPmmIds: [
        'pmm_pasta_saumon',
        'pmm_2',
        'pmm_3',
        'pmm_4',
        'pmm_fajita',
        'pmm_noodles',
        'pmm_paella',
        'pmm_bowl_thai',
        'pmm_poulet_riz'
      ],
      pmmDistribution: 'midi_soir',
      pmmSavorySides: 'non',
      dessertPreference: 'non',
      dessertTypes: [],
      dessertMeals: [],
      allowedSupplementIds: [
        'sup_44', // Oméga 3 Epax Nutripure
        'sup_45', // Magnésium Taurine B6 Nutripure
        'sup_43', // Multivitamines Nutripure
        'sup_54'  // Créatine Creapure Nutripure
      ],
      granularPermissions: {
        baseKcal: true,
        proteinTarget: true,
        carbsTarget: false,
        fatTarget: false,
        meals: false,
        meal_matin: false,
        meal_midi: true,
        meal_soir: true,
        supplements: true,
        freeMeals: false
      }
    }
  },
  { id: 'u_client_2', role: 'client', name: 'Julie', email: 'julie@example.com', coachId: 'u_coach_1', sportQuestionnaireStatus: 'disponible', nutritionQuestionnaireStatus: 'disponible', sportProgramStatus: 'disponible' },
  { id: 'u_client_3', role: 'client', name: 'Lucas', email: 'lucas@example.com', coachId: 'u_coach_1', sportQuestionnaireStatus: 'disponible', nutritionQuestionnaireStatus: 'disponible', sportProgramStatus: 'disponible' },
  {
    id: 'u_client_new',
    role: 'client',
    name: 'Marc Dumont',
    email: 'marc.dumont@natifbody.fr',
    phone: '06 12 34 56 78',
    pin: '5678',
    status: 'pending',
    hasNatifBody: true,
    hasNutriCoaching: false,
    sportQuestionnaireStatus: 'a_completer',
    nutritionQuestionnaireStatus: 'a_completer',
    sportProgramStatus: 'a_preparer',
    bilanDeForme: {
      conditionPhysique: 'Moyenne',
      ressentis: ['Manque d\'énergie', 'Essoufflement rapide', 'Perte de tonus musculaire'],
      dureeSituation: 'Depuis 6 mois à 1 an',
      aucuneContrainte: false,
      contraintesPhysiquesDetails: 'Sensibilité au genou droit suite à une entorse',
      declic: 'Reprendre le contrôle de mon corps et retrouver la forme',
      resultatsRecherches: ['Retrouver du dynamisme', 'Perdre de la graisse abdominale', 'Prendre du muscle'],
      objectifPrioritaire: 'Remise en forme globale & Perte de gras',
      premiersResultatsDelai: 'Dans les 4 premières semaines',
      impactAttendu: 'Meilleure vitalité et confiance en moi',
      importancePersonnelle: 'Priorité absolue',
      tempsPenseeReprise: 'Depuis 6 mois',
      frequenceHebdo: 3,
      disponibilites: {
        'Lundi': ['Soir (18h-20h)'],
        'Mercredi': ['Soir (18h-20h)'],
        'Vendredi': ['Soir (18h-20h)'],
        'Samedi': ['Matin (9h-12h)']
      },
      encouragement: 'Oui, mon entourage me soutient',
      demarrage: 'La semaine prochaine',
      nom: 'Dumont',
      prenom: 'Marc',
      telephone: '06 12 34 56 78',
      meilleurHoraireContact: 'En fin de journée après 17h',
      email: 'marc.dumont@natifbody.fr',
      profession: 'Ingénieur',
      adressePostale: '44000 Nantes'
    }
  },
  { id: 'u_auto_1', role: 'autonomous', name: 'Alex Autonome', email: 'alex@example.com' },
];

export const mockChangeRequests: ChangeRequest[] = [
  { id: 'cr1', clientId: 'u_client_1', clientName: 'Victor', date: '2026-08-22 14:00', field: 'Dîner', requestMessage: 'Je voudrais remplacer le Skyr par du Fromage blanc ce soir.', aiProposal: 'Impact: +12 kcal, -1g protéines. Remplacement possible avec 220g de Fromage Blanc 0%.', status: 'pending' }
];

export const mockNotifications: Notification[] = [
  { id: 'n1', userId: 'u_coach_1', title: 'Nouvelle demande', message: 'Victor a demandé une modification de son plan.', date: '2026-08-22 14:05', read: false, type: 'info' },
  { id: 'n2', userId: 'u_client_1', title: 'Check-in disponible', message: 'Il est temps de remplir votre bilan hebdomadaire.', date: '2026-08-21 08:00', read: true, type: 'alert' }
];

export const mockLicenses: License[] = [
  { id: 'l1', clientId: 'u_client_1', type: 'coaching', startDate: '2026-01-01', endDate: '2027-01-01', status: 'active' }
];

export const mockSubscriptions: Subscription[] = [
  { id: 's1', clientId: 'u_client_1', planName: 'Coaching Premium', price: 89.90, interval: 'monthly', nextBillingDate: '2026-09-01', status: 'active' }
];

export const mockCheckIns: CheckIn[] = [
  { id: 'chk1', clientId: 'u_client_1', date: '2026-08-15', weight: 84.2, waist: 82, adherence: 92, hunger: 6, energy: 8, sleep: 7, stress: 4, digestion: 9, notes: 'Semaine top, juste eu un peu faim vendredi soir.', aiSummary: 'Poids: -0.4 kg. Faim gérable. Recommandation: Maintenir les calories.' }
];

export const mockHistory: HistoryLog[] = [
  { id: 'h1', clientId: 'u_client_2', authorName: 'Nicolas Coach', date: '2026-08-23 14:32', description: 'Modification des calories Training', oldValue: '2200 kcal', newValue: '2300 kcal' },
  { id: 'h2', clientId: 'u_client_2', authorName: 'Victor', date: '2026-08-24 09:15', description: 'Remplacement Skyr par Fromage blanc 0%' },
];

export const mockMessages: Message[] = [
  { id: 'm1', clientId: 'u_client_2', senderId: 'u_client_2', content: 'Salut Nicolas, je peux remplacer le poulet par du saumon ce soir ?', date: '2026-08-22 10:00' },
  { id: 'm2', clientId: 'u_client_2', senderId: 'u_coach_1', content: 'Oui bien sûr, mais attention aux lipides. J\'ai ajusté ton plan pour que les macros collent.', date: '2026-08-22 10:45' },
];

export const mockAlerts: CoachAlert[] = [
  { id: 'a1', clientId: 'u_client_1', clientName: 'Victor', type: 'warning', title: 'Stagnation possible', description: 'Poids moyen stable depuis 14 jours.', date: '2026-08-22' },
  { id: 'a2', clientId: 'u_client_2', clientName: 'Julie', type: 'info', title: 'Demande de modification', description: 'Remplacement dîner mardi.', date: '2026-08-22' },
  { id: 'a3', clientId: 'u_client_3', clientName: 'Lucas', type: 'danger', title: 'Adhérence faible', description: 'Calories dépassées 5 jours sur 7.', date: '2026-08-21' },
];

export const defaultSettings: UserSettings = {
  weightKg: 86,
  bodyFatPercent: 14.5,
  proteinTarget: 0 as any,
  carbsTarget: 0 as any,
  fatsTarget: 0 as any,
  baseKcal: 2200,
  trainingDaysPerWeek: 4,
  permissionMode: 'semi',
  lockedFields: ['baseKcal', 'proteinTarget', 'pmm_soir'], // Legacy
  granularPermissions: {
    baseKcal: true, // true = locked
    proteinTarget: true,
    carbsTarget: false,
    fatTarget: false,
    meals: false,
    meal_matin: false,
    meal_midi: true,
    meal_soir: true,
    supplements: true,
    freeMeals: false
  },
  allowedFoodIds: [
    'f_avoine',
    'f_fruits_rouges',
    'f_bjorg',
    'f_banane',
    'f_pain_seigle',
    'f_galettes_riz',
    'f_gainer',
    'f_beurre_cacahuetes',
    'f_skyr',
    'f_soupe',
    'f_huile_olive'
  ],
  allowedPmmIds: [
    'pmm_pasta_saumon',
    'pmm_2',
    'pmm_3',
    'pmm_4',
    'pmm_fajita',
    'pmm_noodles',
    'pmm_paella',
    'pmm_bowl_thai',
    'pmm_poulet_riz'
  ],
  pmmDistribution: 'midi_soir',
  pmmSavorySides: 'non',
  dessertPreference: 'non',
  dessertTypes: [],
  dessertMeals: [],
  allowedSupplementIds: [
    'sup_44',
    'sup_45',
    'sup_43',
    'sup_54'
  ]
};

export const defaultFoods: Food[] = [
  { id: 'f_avoine', name: 'Flocons d\'avoine Carrefour / Auchan Bio', kcal: 372, protein: 13.5, carbs: 58.7, fat: 7, unit: '100g' },
  { id: 'f_fruits_rouges', name: 'Fruits rouges surgelés', kcal: 35, protein: 1, carbs: 5, fat: 0, unit: '100g' },
  { id: 'f_bjorg', name: 'Bjorg Amande Bio (29 kcal/100ml)', kcal: 29, protein: 0.5, carbs: 4.6, fat: 1.2, unit: '100ml' },
  { id: 'f_banane', name: 'Banane', kcal: 90, protein: 1.1, carbs: 22.8, fat: 0.3, unit: '100g' },
  { id: 'f_pain_seigle', name: 'Pain complet de seigle', kcal: 195, protein: 5.5, carbs: 36, fat: 1.5, unit: '100g' },
  { id: 'f_galettes_riz', name: 'Galettes de riz Bjorg', kcal: 379, protein: 8.7, carbs: 77, fat: 3.1, unit: '100g' },
  { id: 'f_gainer', name: 'Pure Gainer Nutripure chocolat', kcal: 389, protein: 35, carbs: 41, fat: 7.6, unit: '100g' },
  { id: 'f_beurre_cacahuetes', name: 'Beurre de cacahuète Menguy\'s', kcal: 610, protein: 28, carbs: 13, fat: 48, unit: '100g' },
  { id: 'f_skyr', name: 'Skyr / Petits-suisses (Yoplait)', kcal: 87, protein: 9, carbs: 4, fat: 3.8, unit: '100g' },
  { id: 'f_soupe', name: 'Gaspacho Alvalle / Soupe de légumes', kcal: 40.5, protein: 0.9, carbs: 3.55, fat: 2.25, unit: '100ml' },
  { id: 'f_huile_olive', name: 'Huile d\'olive vierge extra', kcal: 900, protein: 0, carbs: 0, fat: 100, unit: '100g' },
];

export const defaultPrepMyMeals: PrepMyMeal[] = [
  { id: 'pmm_pasta_saumon', name: 'Saumon & pâtes protéinées à la crème (XL, 2 Portions)', kcal: 1138, protein: 94, carbs: 146, fat: 15, ranking: '1 kg' },
  { id: 'pmm_2', name: 'Bolognaise Vegan (XL, 2 Portions)', kcal: 1104, protein: 82, carbs: 150, fat: 14, ranking: '1 kg' },
  { id: 'pmm_3', name: 'Butter Chicken (XL, 2 Portions)', kcal: 1250, protein: 90, carbs: 132, fat: 38, ranking: '1 kg' },
  { id: 'pmm_4', name: 'Pâtes protéinées à la bolognaise (XL, 2 Portions)', kcal: 1260, protein: 86, carbs: 150, fat: 32, ranking: '1 kg' },
  { id: 'pmm_fajita', name: 'Fajita Bowl (XL, 2 Portions)', kcal: 1100, protein: 109, carbs: 115, fat: 21, ranking: '1 kg' },
  { id: 'pmm_noodles', name: 'Wok de nouilles sautées sauce cacahuètes (XL, 2 Portions)', kcal: 1140, protein: 87, carbs: 84, fat: 48, ranking: '1 kg' },
  { id: 'pmm_paella', name: 'Paëlla au poulet (XL, 2 Portions)', kcal: 980, protein: 80, carbs: 90, fat: 29, ranking: '1 kg' },
  { id: 'pmm_bowl_thai', name: 'Bowl Thaï au poulet (XL, 2 Portions)', kcal: 660, protein: 100, carbs: 25, fat: 13, ranking: '1 kg' },
  { id: 'pmm_poulet_riz', name: 'Poulet, riz & brocoli (XL, 2 Portions)', kcal: 910, protein: 83, carbs: 118, fat: 9, ranking: '1 kg' },
];

export const defaultSupplements: Supplement[] = [
  {id:"sup_0",name:"Whey isolate Nutripure (Chocolat)",dose:"30g",kcal:112,active:true,protein:27.5,carbs:0.5,fat:0.2},
  {id:"sup_1",name:"Whey isolate Nutripure (Vanille)",dose:"30g",kcal:112,active:true,protein:28.2,carbs:0.4,fat:0.1},
  {id:"sup_2",name:"Whey isolate Nutripure (Fraise)",dose:"30g",kcal:112,active:true,protein:28,carbs:0.4,fat:0.1},
  {id:"sup_3",name:"Whey isolate Nutripure (Neutre)",dose:"30g",kcal:114,active:true,protein:28.5,carbs:0,fat:0},
  {id:"sup_4",name:"Whey isolate Nutripure (Caramel)",dose:"30g",kcal:113,active:true,protein:27.8,carbs:0.5,fat:0.1},
  {id:"sup_5",name:"Whey isolate Nutripure (Café Frappé)",dose:"30g",kcal:112,active:false,protein:27.5,carbs:0.5,fat:0.1},
  {id:"sup_6",name:"Whey Native Nutripure (Neutre)",dose:"30g",kcal:115,active:false,protein:25,carbs:2,fat:0.8},
  {id:"sup_7",name:"Whey Native Nutripure (Chocolat)",dose:"30g",kcal:115,active:false,protein:24,carbs:2.5,fat:0.9},
  {id:"sup_8",name:"Whey Native Nutripure (Vanille)",dose:"30g",kcal:115,active:false,protein:24.5,carbs:2.2,fat:0.8},
  {id:"sup_9",name:"Protéine Végétale Nutripure (Chocolat)",dose:"30g",kcal:110,active:false,protein:23,carbs:1.5,fat:1.3},
  {id:"sup_10",name:"Protéine Végétale Nutripure (Vanille)",dose:"30g",kcal:110,active:false,protein:23.5,carbs:1.2,fat:1.2},
  {id:"sup_11",name:"Protéine de Pois Nutripure",dose:"30g",kcal:118,active:false,protein:24,carbs:0.5,fat:2.5},
  {id:"sup_12",name:"Protéine de Riz Nutripure",dose:"30g",kcal:115,active:false,protein:23.5,carbs:0.5,fat:1.5},
  {id:"sup_13",name:"Peptides de collagène (Peptan) Nutripure",dose:"10g",kcal:36,active:false,protein:9,carbs:0,fat:0},
  {id:"sup_14",name:"Collagène Marin Nutripure",dose:"10g",kcal:36,active:false,protein:9,carbs:0,fat:0},
  {id:"sup_15",name:"Collagène Type II Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_16",name:"Caséine Micellaire Nutripure (Chocolat)",dose:"30g",kcal:105,active:false,protein:24,carbs:1.5,fat:0.5},
  {id:"sup_17",name:"Caséine Micellaire Nutripure (Vanille)",dose:"30g",kcal:105,active:false,protein:24.5,carbs:1.2,fat:0.5},
  {id:"sup_18",name:"Clear Whey Nutripure (Pêche)",dose:"25g",kcal:85,active:false,protein:20,carbs:0.5,fat:0},
  {id:"sup_19",name:"Clear Whey Nutripure (Fraise)",dose:"25g",kcal:85,active:false,protein:20,carbs:0.5,fat:0},
  {id:"sup_20",name:"Protéine de Boeuf Nutripure",dose:"30g",kcal:115,active:false,protein:27,carbs:0,fat:0.5},
  {id:"sup_21",name:"BCAA 2:1:1 Nutripure (Neutre)",dose:"10g",kcal:40,active:false,protein:10,carbs:0,fat:0},
  {id:"sup_22",name:"BCAA 2:1:1 Nutripure (Fraise)",dose:"10g",kcal:40,active:false,protein:10,carbs:0,fat:0},
  {id:"sup_23",name:"BCAA 4:1:1 Nutripure",dose:"10g",kcal:40,active:false,protein:10,carbs:0,fat:0},
  {id:"sup_24",name:"EAA Nutripure (Fraise)",dose:"10g",kcal:40,active:false,protein:10,carbs:0,fat:0},
  {id:"sup_25",name:"EAA Nutripure (Citron)",dose:"10g",kcal:40,active:false,protein:10,carbs:0,fat:0},
  {id:"sup_26",name:"PeptoPro Nutripure",dose:"15g",kcal:54,active:false,protein:12,carbs:0,fat:0},
  {id:"sup_27",name:"L-Glutamine Nutripure",dose:"5g",kcal:20,active:false,protein:5,carbs:0,fat:0},
  {id:"sup_28",name:"L-Citrulline Nutripure",dose:"5g",kcal:0,active:false},
  {id:"sup_29",name:"Arginine AAKG Nutripure",dose:"3g",kcal:0,active:false},
  {id:"sup_30",name:"Beta-Alanine Nutripure",dose:"3g",kcal:0,active:false},
  {id:"sup_31",name:"Taurine Nutripure",dose:"2g",kcal:0,active:false},
  {id:"sup_32",name:"Tyrosine Nutripure",dose:"2g",kcal:0,active:false},
  {id:"sup_33",name:"HMB Nutripure",dose:"3g",kcal:0,active:false},
  {id:"sup_34",name:"Maltodextrine Nutripure",dose:"40g",kcal:152,active:false,protein:0,carbs:38,fat:0},
  {id:"sup_35",name:"Dextrose Nutripure",dose:"40g",kcal:148,active:false,protein:0,carbs:37,fat:0},
  {id:"sup_36",name:"Waxy Maize Nutripure",dose:"40g",kcal:152,active:false,protein:0,carbs:38,fat:0},
  {id:"sup_37",name:"Palatinose Nutripure",dose:"40g",kcal:150,active:false,protein:0,carbs:38,fat:0},
  {id:"sup_38",name:"Cluster Dextrin Nutripure",dose:"40g",kcal:152,active:false,protein:0,carbs:38,fat:0},
  {id:"sup_39",name:"Farine de Patate Douce Nutripure",dose:"50g",kcal:180,active:false,protein:2,carbs:40,fat:0.5},
  {id:"sup_40",name:"Poudre d'Avoine Nutripure",dose:"50g",kcal:190,active:false,protein:6,carbs:30,fat:4},
  {id:"sup_41",name:"Pre-workout PURE WORKOUT Nutripure",dose:"15g",kcal:20,active:false,protein:4,carbs:1,fat:0},
  {id:"sup_42",name:"Pre-workout sans caféine Nutripure",dose:"15g",kcal:20,active:false,protein:4,carbs:1,fat:0},
  {id:"sup_43",name:"Multivitamines Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_44",name:"Oméga 3 Epax Nutripure",dose:"3 capsules",kcal:27,active:false,fat:3},
  {id:"sup_45",name:"Magnésium Taurine B6 Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_46",name:"Vitamine D3 K2 Nutripure",dose:"1 goutte",kcal:0,active:false},
  {id:"sup_47",name:"Vitamine C Liposomale Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_48",name:"Zinc Picolinate Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_49",name:"ZMB Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_50",name:"Fer Bisglycinate Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_51",name:"Calcium Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_52",name:"Potassium Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_53",name:"Selenium Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_54",name:"Créatine Creapure Nutripure",dose:"3,4g",kcal:0,active:false},
  {id:"sup_55",name:"Glycine Nutripure",dose:"5g",kcal:20,active:false,protein:5,carbs:0,fat:0},
  {id:"sup_56",name:"Ashwagandha KSM-66 Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_57",name:"Curcumine Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_58",name:"Active Articulations Nutripure",dose:"3 gélules",kcal:0,active:false},
  {id:"sup_59",name:"Pure Biotics Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_60",name:"Pure Digestion Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_61",name:"Fenugrec Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_62",name:"Rhodiola Rosea Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_63",name:"L-Carnitine Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_64",name:"Maca Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_65",name:"Tribulus Terrestris Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_66",name:"Ginseng Panax Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_67",name:"Spiruline Nutripure",dose:"4 comprimés",kcal:5,active:false,protein:1},
  {id:"sup_68",name:"Chlorella Nutripure",dose:"4 comprimés",kcal:5,active:false,protein:1},
  {id:"sup_69",name:"Ginkgo Biloba Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_70",name:"Acide Hyaluronique Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_71",name:"Mélatonine Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_72",name:"Valériane Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_73",name:"Passiflore Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_74",name:"Chardon Marie (Foie) Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_75",name:"Boswellia Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_76",name:"MSM Nutripure",dose:"3g",kcal:0,active:false},
  {id:"sup_77",name:"Glucosamine Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_78",name:"Chondroïtine Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_79",name:"Quercétine Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_80",name:"Astaxanthine Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_81",name:"Coenzyme Q10 Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_82",name:"Berbérine Nutripure",dose:"2 gélules",kcal:0,active:false},
  {id:"sup_83",name:"Levure de Riz Rouge Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_84",name:"Biotine (Vitamine B8) Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_85",name:"Acide Folique (B9) Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_86",name:"Vitamines B Complexe Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_87",name:"Barre Protéinée Nutripure (Cacahuète)",dose:"60g",kcal:220,active:false,protein:20,carbs:15,fat:9},
  {id:"sup_88",name:"Barre Protéinée Nutripure (Chocolat)",dose:"60g",kcal:215,active:false,protein:20,carbs:16,fat:8},
  {id:"sup_89",name:"Pâte à Tartiner Protéinée Nutripure",dose:"15g",kcal:80,active:false,protein:3,carbs:5,fat:6},
  {id:"sup_90",name:"Beurre de Cacahuète Nutripure",dose:"15g",kcal:90,active:false,protein:4,carbs:2,fat:7.5},
  {id:"sup_91",name:"Purée d'Amande Nutripure",dose:"15g",kcal:95,active:false,protein:3.5,carbs:1,fat:8.5},
  {id:"sup_92",name:"Thé Vert Matcha Nutripure",dose:"2g",kcal:0,active:false},
  {id:"sup_93",name:"Infusion Détox Nutripure",dose:"1 sachet",kcal:0,active:false},
  {id:"sup_94",name:"Electrolytes Nutripure (Citron)",dose:"5g",kcal:0,active:false},
  {id:"sup_95",name:"Electrolytes Nutripure (Fruits rouges)",dose:"5g",kcal:0,active:false},
  {id:"sup_96",name:"Gainer Nutripure (Chocolat)",dose:"100g",kcal:380,active:false,protein:30,carbs:55,fat:4},
  {id:"sup_97",name:"Gainer Nutripure (Vanille)",dose:"100g",kcal:380,active:false,protein:30,carbs:55,fat:4},
  {id:"sup_98",name:"Pure Brûleur Nutripure (Fat burner)",dose:"3 gélules",kcal:0,active:false},
  {id:"sup_99",name:"Drainer Nutripure",dose:"20ml",kcal:5,active:false},
  {id:"sup_100",name:"Collagen + Vit C Nutripure",dose:"10g",kcal:36,active:false,protein:9,carbs:0,fat:0},
  {id:"sup_101",name:"Collagène Végétalien Nutripure",dose:"10g",kcal:35,active:false,protein:0,carbs:8,fat:0},
  {id:"sup_102",name:"Huile de Krill Nutripure",dose:"2 capsules",kcal:10,active:false,fat:1},
  {id:"sup_103",name:"Vitamine E Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_104",name:"Probiotiques Flore Intime Nutripure",dose:"1 gélule",kcal:0,active:false},
  {id:"sup_105",name:"Millepertuis Nutripure",dose:"2 gélules",kcal:0,active:false}
];

export const defaultMealPlans: MealPlanConfig[] = [
  { id: 'mp_thai_t', dayType: 'Training', prepMyMealId: 'pmm_bowl_thai', wheyG: 30, avoineG: 100, fruitsRougesG: 150, bjorgMl: 300, bananeG: 200, painSeigleG: 125, beurreCacahuetesG: 30, skyrG: 245, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_thai_r', dayType: 'Repos', prepMyMealId: 'pmm_bowl_thai', wheyG: 30, avoineG: 80, fruitsRougesG: 150, bjorgMl: 300, bananeG: 135, painSeigleG: 40, beurreCacahuetesG: 35, skyrG: 310, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_poulet_t', dayType: 'Training', prepMyMealId: 'pmm_poulet_riz', wheyG: 60, avoineG: 55, fruitsRougesG: 150, bjorgMl: 300, bananeG: 160, painSeigleG: 0, beurreCacahuetesG: 50, skyrG: 180, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_poulet_r', dayType: 'Repos', prepMyMealId: 'pmm_poulet_riz', wheyG: 70, avoineG: 25, fruitsRougesG: 150, bjorgMl: 300, bananeG: 0, painSeigleG: 0, beurreCacahuetesG: 50, skyrG: 150, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_fajita_t', dayType: 'Training', prepMyMealId: 'pmm_fajita', wheyG: 35, avoineG: 45, fruitsRougesG: 150, bjorgMl: 300, bananeG: 175, painSeigleG: 0, beurreCacahuetesG: 30, skyrG: 265, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_fajita_r', dayType: 'Repos', prepMyMealId: 'pmm_fajita', wheyG: 50, avoineG: 20, fruitsRougesG: 150, bjorgMl: 300, bananeG: 25, painSeigleG: 0, beurreCacahuetesG: 30, skyrG: 150, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_pasta_t', dayType: 'Training', prepMyMealId: 'pmm_pasta_saumon', wheyG: 65, avoineG: 20, fruitsRougesG: 150, bjorgMl: 300, bananeG: 120, painSeigleG: 0, beurreCacahuetesG: 45, skyrG: 100, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_pasta_r', dayType: 'Repos', prepMyMealId: 'pmm_pasta_saumon', wheyG: 70, avoineG: 0, fruitsRougesG: 150, bjorgMl: 300, bananeG: 0, painSeigleG: 0, beurreCacahuetesG: 35, skyrG: 100, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_noodles_t', dayType: 'Training', prepMyMealId: 'pmm_noodles', wheyG: 40, avoineG: 70, fruitsRougesG: 150, bjorgMl: 300, bananeG: 175, painSeigleG: 0, beurreCacahuetesG: 15, skyrG: 370, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_noodles_r', dayType: 'Repos', prepMyMealId: 'pmm_noodles', wheyG: 65, avoineG: 20, fruitsRougesG: 150, bjorgMl: 300, bananeG: 90, painSeigleG: 0, beurreCacahuetesG: 25, skyrG: 150, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_paella_t', dayType: 'Training', prepMyMealId: 'pmm_paella', wheyG: 50, avoineG: 70, fruitsRougesG: 150, bjorgMl: 300, bananeG: 210, painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 475, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
  { id: 'mp_paella_r', dayType: 'Repos', prepMyMealId: 'pmm_paella', wheyG: 85, avoineG: 20, fruitsRougesG: 150, bjorgMl: 300, bananeG: 110, painSeigleG: 0, beurreCacahuetesG: 15, skyrG: 150, soupeMl: 250, huileOliveG: 17, omega3Dose: 1 },
];
