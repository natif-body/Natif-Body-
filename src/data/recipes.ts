export interface RecipeIngredient {
  foodId: string;
  role: 'protein' | 'carb' | 'fat' | 'veg' | 'flavor' | 'base';
  optional: boolean;
}

export interface Recipe {
  id: string;
  name: string;
  meals: ('Matin' | 'Midi' | 'Soir' | 'Collation')[];
  difficulty: 'sans_cuisson' | 'tres_simple' | 'simple' | 'intermediaire';
  prepTime: number; // minutes
  equipment: string[];
  texture: string[];
  prepType: 'instant' | 'plusieurs_portions' | 'plusieurs_jours';
  ingredients: RecipeIngredient[];
  instructions: string[];
}

export const recipesDB: Recipe[] = [
  {
    id: 'r_pancakes_avoine',
    name: 'Pancakes avoine-banane protéinés',
    meals: ['Matin', 'Collation'],
    difficulty: 'simple',
    prepTime: 10,
    equipment: ['Plaques de cuisson'],
    texture: ['Pancakes et bowl cakes', 'Petit-déjeuner sucré'],
    prepType: 'instant',
    ingredients: [
      { foodId: 'f_avoine', role: 'carb', optional: false },
      { foodId: 'f_banane', role: 'carb', optional: false },
      { foodId: 'f_oeuf', role: 'protein', optional: false },
      { foodId: 'f_whey', role: 'protein', optional: true },
      { foodId: 'f_skyr', role: 'protein', optional: true },
    ],
    instructions: [
      "Écraser ou mixer la banane avec l'œuf.",
      "Ajouter les flocons d'avoine et la whey.",
      "Mélanger jusqu'à obtenir une pâte homogène.",
      "Cuire les pancakes dans une poêle.",
      "Servir avec le fromage blanc ou skyr."
    ]
  },
  {
    id: 'r_steak_potatoes',
    name: 'Steak haché, potatoes et avocat',
    meals: ['Midi', 'Soir'],
    difficulty: 'intermediaire',
    prepTime: 25,
    equipment: ['Four', 'Air fryer', 'Plaques de cuisson'],
    texture: ['Plats avec riz ou pommes de terre', 'Repas chauds'],
    prepType: 'instant',
    ingredients: [
      { foodId: 'f_steak_5', role: 'protein', optional: false },
      { foodId: 'f_pomme_de_terre', role: 'carb', optional: false },
      { foodId: 'f_avocat', role: 'fat', optional: false },
      { foodId: 'f_courgette', role: 'veg', optional: true },
      { foodId: 'f_huile_olive', role: 'fat', optional: true },
    ],
    instructions: [
      "Découper les pommes de terre en potatoes.",
      "Mélanger avec la quantité prévue d'huile d'olive et les épices.",
      "Cuire à l'air fryer ou au four.",
      "Faire revenir ou griller les courgettes.",
      "Saisir le steak selon la cuisson souhaitée.",
      "Servir avec l'avocat."
    ]
  },
  {
    id: 'r_baked_oats',
    name: 'Baked oats à la banane',
    meals: ['Matin', 'Collation'],
    difficulty: 'simple',
    prepTime: 20,
    equipment: ['Four', 'Air fryer'],
    texture: ['Porridges et baked oats', 'Petit-déjeuner sucré'],
    prepType: 'plusieurs_portions',
    ingredients: [
      { foodId: 'f_avoine', role: 'carb', optional: false },
      { foodId: 'f_banane', role: 'carb', optional: false },
      { foodId: 'f_oeuf', role: 'protein', optional: false },
      { foodId: 'f_bjorg', role: 'base', optional: false },
      { foodId: 'f_whey', role: 'protein', optional: true }
    ],
    instructions: [
      "Mélanger ou mixer les ingrédients.",
      "Verser dans un récipient adapté au four.",
      "Cuire à 180°C pendant environ 15-20 min.",
      "Laisser tiédir avant de déguster."
    ]
  },
  {
    id: 'r_cabillaud_gratine',
    name: 'Cabillaud gratiné au parmesan et penne',
    meals: ['Midi', 'Soir'],
    difficulty: 'intermediaire',
    prepTime: 20,
    equipment: ['Plaques de cuisson', 'Four', 'Air fryer'],
    texture: ['Plats de pâtes', 'Gratins', 'Repas chauds'],
    prepType: 'instant',
    ingredients: [
      { foodId: 'f_cabillaud', role: 'protein', optional: false },
      { foodId: 'f_pates', role: 'carb', optional: false },
      { foodId: 'f_tomate', role: 'veg', optional: false },
      { foodId: 'f_parmesan', role: 'fat', optional: false },
      { foodId: 'f_huile_olive', role: 'fat', optional: true },
    ],
    instructions: [
      "Cuire les penne dans l'eau bouillante.",
      "Préparer la tomate avec les légumes et l'assaisonnement.",
      "Cuire le cabillaud à la poêle ou au four.",
      "Ajouter le parmesan sur le cabillaud et faire gratiner."
    ]
  },
  {
    id: 'r_salade_poulet',
    name: 'Salade composée au poulet',
    meals: ['Midi', 'Soir'],
    difficulty: 'tres_simple',
    prepTime: 10,
    equipment: ['Aucun', 'Plaques de cuisson'],
    texture: ['Salades composées', 'Repas froids'],
    prepType: 'plusieurs_jours',
    ingredients: [
      { foodId: 'f_poulet', role: 'protein', optional: false },
      { foodId: 'f_riz', role: 'carb', optional: true },
      { foodId: 'f_tomate', role: 'veg', optional: true },
      { foodId: 'f_avocat', role: 'fat', optional: true },
      { foodId: 'f_huile_olive', role: 'fat', optional: true },
    ],
    instructions: [
      "Cuire le poulet (et le riz si inclus) et laisser refroidir.",
      "Couper les légumes (tomates) et l'avocat en morceaux.",
      "Mélanger le tout dans un grand bol.",
      "Assaisonner avec l'huile d'olive."
    ]
  },
  {
    id: 'r_fromage_blanc_fruits',
    name: 'Bol Fromage blanc, fruits et flocons',
    meals: ['Matin', 'Collation'],
    difficulty: 'sans_cuisson',
    prepTime: 2,
    equipment: ['Aucun'],
    texture: ['Bowls', 'Petit-déjeuner sucré', 'Repas froids'],
    prepType: 'instant',
    ingredients: [
      { foodId: 'f_skyr', role: 'protein', optional: false },
      { foodId: 'f_fruits_rouges', role: 'carb', optional: true },
      { foodId: 'f_banane', role: 'carb', optional: true },
      { foodId: 'f_avoine', role: 'carb', optional: false },
      { foodId: 'f_beurre_cacahuetes', role: 'fat', optional: true }
    ],
    instructions: [
      "Verser le fromage blanc/skyr dans un bol.",
      "Ajouter les fruits (frais ou décongelés).",
      "Parsemer de flocons d'avoine et ajouter le beurre de cacahuète."
    ]
  },
  {
    id: 'r_wrap_poulet',
    name: 'Wrap au poulet et crudités',
    meals: ['Midi', 'Soir'],
    difficulty: 'tres_simple',
    prepTime: 5,
    equipment: ['Aucun'],
    texture: ['Sandwichs et wraps', 'Repas froids'],
    prepType: 'instant',
    ingredients: [
      { foodId: 'f_pain_seigle', role: 'carb', optional: false }, 
      { foodId: 'f_poulet', role: 'protein', optional: false },
      { foodId: 'f_tomate', role: 'veg', optional: false },
      { foodId: 'f_avocat', role: 'fat', optional: true }
    ],
    instructions: [
      "Prendre une portion de pain/wrap.",
      "Garnir de poulet, crudités et avocat.",
      "Rouler ou plier et déguster."
    ]
  }
];
