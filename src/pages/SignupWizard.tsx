import { generateActivationCode } from '../lib/cloudSync';
import { PREP_MY_MEAL } from '../config/partners';
import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../store/AppContext';
import { User, UserSettings, Goal, Food } from '../types';
import { autoBalancePlan } from '../lib/calculations';
import { v4 as uuidv4 } from 'uuid';
import { 
  CheckCircle2, ChevronLeft, 
  Flame, Shield, Dumbbell, 
  Activity, Apple, 
  ArrowRight, Salad, Sparkles, 
  Coffee, Utensils, PackageCheck, Check
} from 'lucide-react';
import { isFoodExcluded } from '../lib/exclusions';

type DietIntensity = 'perte_rapide' | 'perte_durable' | 'maintien' | 'prise_masse' | 'prise_masse_rapide';
type ActivityLevel = 'sédentaire' | 'légèrement_actif' | 'actif' | 'très_actif';

interface WizardFoodPack {
  id: string;
  label: string;
  subtitle: string;
  keywords: string[];
  families?: string[];
}

const normalizeText = (value: string) =>
  (value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const computeAgeFromBirthDate = (dateStr?: string): number | '' => {
  if (!dateStr) return '';
  const dob = new Date(dateStr);
  if (Number.isNaN(dob.getTime())) return '';
  const today = new Date();
  let years = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    years--;
  }
  return years > 10 && years < 110 ? years : '';
};

const mapBilanActivityLevel = (niveau?: string): ActivityLevel | null => {
  if (!niveau) return null;
  const n = normalizeText(niveau);
  if (n.includes('sedentaire')) return 'sédentaire';
  if (n.includes('tres actif') || n.includes('intense')) return 'très_actif';
  if (n.includes('modere') || n === 'actif') return 'actif';
  if (n.includes('leger')) return 'légèrement_actif';
  return null;
};

const mapBilanGoalIntensity = (objectif?: string): DietIntensity | null => {
  if (!objectif) return null;
  const n = normalizeText(objectif);
  if (n.includes('perdre') || n.includes('mincir') || n.includes('gras') || n.includes('seche')) {
    return 'perte_durable';
  }
  if (n.includes('muscler') || n.includes('fort') || n.includes('masse')) {
    return 'prise_masse';
  }
  if (n.trim().length > 0) {
    return 'maintien';
  }
  return null;
};

const mapBilanExclusions = (contraintes?: string): string[] => {
  if (!contraintes) return [];
  const n = normalizeText(contraintes);
  const res: string[] = [];
  if (n.includes('vegetarien') || n.includes('sans viande')) res.push('sans_viande');
  if (n.includes('sans porc') || n.includes('halal')) res.push('sans_porc');
  if (n.includes('sans poisson')) res.push('sans_poisson');
  if (n.includes('lactose')) res.push('sans_lactose');
  if (n.includes('gluten')) res.push('sans_gluten');
  return res;
};

const WIZARD_PACKS_BY_STEP: Record<number, WizardFoodPack[]> = {
  // Step 11: Sources de Protéines
  11: [
    {
      id: 'prot_viande_poisson',
      label: 'Pack Viande & Poisson',
      subtitle: 'Poulet, dinde, bœuf maigre, saumon, thon, cabillaud',
      keywords: ['blanc de poulet cuit', 'blanc de dinde cuit', 'steak hache 5%', 'pave de saumon', 'thon au naturel', 'filet de cabillaud']
    },
    {
      id: 'prot_viandes_blanches',
      label: 'Pack Viandes blanches',
      subtitle: 'Poulet, dinde, escalope de veau',
      keywords: ['poulet', 'dinde', 'veau'],
      families: ['Viandes blanches']
    },
    {
      id: 'prot_viandes_rouges',
      label: 'Pack Viandes rouges',
      subtitle: 'Steak haché 5% MG, bavette de bœuf',
      keywords: ['steak hache', 'bavette', 'boeuf', 'bœuf'],
      families: ['Viandes rouges']
    },
    {
      id: 'prot_poissons',
      label: 'Pack Poissons & Fruits de mer',
      subtitle: 'Saumon, thon, cabillaud, colin, maquereau, sardines, crevettes',
      keywords: ['saumon', 'thon', 'cabillaud', 'colin', 'maquereau', 'sardine', 'crevette'],
      families: ['Poissons', 'Fruits de mer']
    },
    {
      id: 'prot_oeufs_laitages',
      label: 'Pack Œufs & Laitages protéinés',
      subtitle: 'Œufs, blancs d’œuf, skyr 0%, fromage blanc, yaourt grec',
      keywords: ['oeuf', 'œuf', 'skyr', 'fromage blanc', 'yaourt grec'],
      families: ['Œufs', 'Skyrs et fromages blancs']
    },
    {
      id: 'prot_vegetales',
      label: 'Pack Protéines végétales',
      subtitle: 'Tofu ferme, tempeh, boisson au soja',
      keywords: ['tofu', 'tempeh', 'soja'],
      families: ['Protéines végétales']
    }
  ],
  // Step 12: Sources de Glucides
  12: [
    {
      id: 'carb_riz_cereales',
      label: 'Pack Riz & Céréales',
      subtitle: 'Riz basmati, riz complet, quinoa, semoule complète, sarrasin',
      keywords: ['riz basmati cuit', 'riz complet', 'quinoa', 'semoule', 'sarrasin']
    },
    {
      id: 'carb_pdt_patate',
      label: 'Pack Pommes de terre & Patate douce',
      subtitle: 'Pomme de terre vapeur, patate douce cuite',
      keywords: ['pomme de terre', 'patate douce'],
      families: ['Pommes de terre']
    },
    {
      id: 'carb_pates_wraps',
      label: 'Pack Pâtes & Wraps',
      subtitle: 'Pâtes complètes, wrap blé complet',
      keywords: ['pates completes cuites', 'wrap', 'tortilla']
    },
    {
      id: 'carb_avoine_matin',
      label: 'Pack Avoine & Petit-déj',
      subtitle: 'Flocons d’avoine complets, galettes de riz',
      keywords: ['flocons d\'avoine', 'galettes de riz']
    },
    {
      id: 'carb_legumineuses',
      label: 'Pack Légumineuses',
      subtitle: 'Lentilles vertes, pois chiches, haricots rouges',
      keywords: ['lentilles', 'pois chiches', 'haricots rouges'],
      families: ['Légumineuses']
    }
  ],
  // Step 13: Sources de Lipides
  13: [
    {
      id: 'fat_huiles',
      label: 'Pack Huiles végétales',
      subtitle: 'Huile d’olive, huile de colza, huile de noix, huile de coco',
      keywords: ['huile d\'olive', 'huile de colza', 'huile de noix', 'huile de coco']
    },
    {
      id: 'fat_oleagineux',
      label: 'Pack Fruits oléagineux',
      subtitle: 'Amandes, noix, noix de cajou, noisettes, pistaches',
      keywords: ['amandes entieres', 'noix (nature)', 'noix de cajou', 'noisettes', 'pistaches', 'noix de pecan']
    },
    {
      id: 'fat_purees_graines',
      label: 'Pack Purées & Graines',
      subtitle: 'Beurre de cacahuète, purée d’amandes, graines de chia, lin',
      keywords: ['beurre de cacahuete', 'puree d\'amandes', 'graines de chia', 'graines de lin']
    },
    {
      id: 'fat_avocat_essentiels',
      label: 'Pack Avocat & Essentiels',
      subtitle: 'Avocat frais, huile d’olive, huile de colza, amandes',
      keywords: ['avocat frais', 'huile d\'olive', 'huile de colza', 'amandes entieres naturelles']
    }
  ],
  // Step 14: Fruits & Légumes
  14: [
    {
      id: 'veg_verts',
      label: 'Pack Légumes verts & Vapeur',
      subtitle: 'Brocoli, haricots verts, courgettes, épinards, asperges',
      keywords: ['brocoli cuit', 'haricots verts cuits', 'courgettes cuites', 'epinard', 'asperges vertes']
    },
    {
      id: 'veg_crudites',
      label: 'Pack Salades & Crudités',
      subtitle: 'Mâche, roquette, tomates cerises, concombre, carotte, poivron',
      keywords: ['mache fraiche', 'roquette fraiche', 'tomates cerises', 'concombre frais', 'carotte', 'poivron rouge']
    },
    {
      id: 'fruit_quotidien',
      label: 'Pack Fruits frais du quotidien',
      subtitle: 'Banane, pomme, poire, kiwi, orange',
      keywords: ['banane fraiche', 'pomme fraiche', 'poire (frais)', 'kiwi (frais)', 'orange (frais)']
    },
    {
      id: 'fruit_rouges',
      label: 'Pack Fruits rouges & Antioxydants',
      subtitle: 'Fruits rouges surgelés, fraise, framboise, myrtille',
      keywords: ['fruits rouges', 'fraise (frais)', 'framboise (frais)', 'myrtille (frais)']
    }
  ]
};

const matchesFoodCategory = (food: Food, categoryKey: 'Protéines' | 'Glucides' | 'Lipides' | 'FruitsLegumes'): boolean => {
  const dom = food.dominantMacro || '';
  const fam = food.family || '';
  const n = normalizeText(food.name);

  if (categoryKey === 'FruitsLegumes') {
    if (n.includes('avocat')) return false; // Avocat is primarily handled as a healthy fat source
    return ['Légumes', 'Fruits'].some(k => fam.includes(k));
  }
  if (categoryKey === 'Protéines') {
    return (
      dom.includes('Protéines') ||
      ['Viandes', 'Poissons', 'Œufs', 'Laitiers', 'Produits laitiers', 'Skyrs', 'Fromages', 'Protéines', 'Volailles', 'Fruits de mer'].some(k => fam.includes(k)) ||
      (fam === 'Boissons végétales' && n.includes('soja'))
    );
  }
  if (categoryKey === 'Glucides') {
    return (
      dom.includes('Glucides') ||
      ['Féculents', 'Céréales', 'Légumineuses', 'Riz', 'Pâtes', 'Pommes de terre', 'Wraps'].some(k => fam.includes(k))
    );
  }
  if (categoryKey === 'Lipides') {
    return (
      dom.includes('Lipides') ||
      n.includes('avocat') ||
      ['Matières grasses', 'Oléagineux', 'Graines'].some(k => fam.includes(k))
    );
  }
  return false;
};

export const SignupWizard: React.FC<{ 
  onComplete: (user: User) => void; 
  onCancel: () => void;
  initialUser?: User;
  skipWelcome?: boolean;
  unifiedFlow?: boolean;
  onBackToSport?: () => void;
}> = ({ onComplete, onCancel, initialUser, skipWelcome = false, unifiedFlow = false, onBackToSport }) => {
  const { 
    foods: allFoods, 
    prepMyMeals, 
    supplements, 
    users,
    addUser, 
    updateUser, 
    currentUser, 
    updateMealPlan, 
    addNotification 
  } = useAppContext();

  const targetExistingUser = initialUser || (currentUser?.role === 'client' ? currentUser : undefined);
  const bilan = targetExistingUser?.bilanDeForme;

  const foods = useMemo(() => {
    const legacyDuplicateIds = new Set(['f_gen_oeuf_entier', 'f_gen_blanc_oeuf', 'f_gen_beurre_cacahuete']);
    const seenNormalized = new Set<string>();

    return allFoods.filter(f => {
      if (f.foodType === 'custom') return false;
      if (legacyDuplicateIds.has(f.id)) return false;

      // Strict exclusion of junk/suboptimal foods for the wizard
      const family = f.family || '';
      if (['Pains et assimilés', 'Produits sucrés', 'Divers', 'Charcuteries', 'Sauces', 'Sauces et condiments', 'Compléments'].includes(family)) {
        return false;
      }

      const n = normalizeText(f.name);
      if (
        n.includes('pain') ||
        n.includes('baguette') ||
        n.includes('brioche') ||
        n.includes('biscotte') ||
        n.includes('sucre') ||
        n.includes('confiture') ||
        n.includes('chocolat') ||
        n.includes('gateau')
      ) {
        return false;
      }

      // Avoid raw/cooked duplicate clutter when both exist (prefer cooked/ready for wizard clarity)
      if (f.id === 'gen_blanc_poulet_cru' || f.id === 'gen_riz_basmati_cru' || f.id === 'gen_pates_completes_cru') {
        return false;
      }

      // Deduplicate raw duplicates from foodsDB when genericFoodsDB already covers them cleanly
      const baseKey = n.replace(/\s*\(cru\/frais\)|\s*\(frais\)|\s*\(nature\)|\s*cuit(e|s)?\s*(vapeur|dur)?|\s*frais|\s*fraiche/g, '').trim();
      if (f.id.startsWith('gen_')) {
        seenNormalized.add(baseKey);
        return true;
      }
      if (seenNormalized.has(baseKey)) {
        return false;
      }
      seenNormalized.add(baseKey);
      return true;
    });
  }, [allFoods]);
  
  const [step, setStep] = useState(skipWelcome && targetExistingUser ? 2 : 1);
  const totalSteps = 14;
  const [finishedUser, setFinishedUser] = useState<User | null>(null);

  // --- Pre-fill detection flags from Bilan de Forme ---
  const bilanGender: 'M' | 'F' | null =
    bilan?.sexe === 'Femme' ? 'F' : bilan?.sexe === 'Homme' ? 'M' : null;
  const bilanAge: number | '' =
    computeAgeFromBirthDate(bilan?.dateNaissance) || (bilan?.age ? Number(bilan.age) : '');
  const bilanActivity = mapBilanActivityLevel(bilan?.activitePhysiqueNiveau);
  const bilanTrainingDays = bilan?.frequenceHebdo ? Number(bilan.frequenceHebdo) : null;
  const bilanGoal = mapBilanGoalIntensity(bilan?.objectifPrioritaire);

  // --- Form States ---
  
  // 1. Intro / Identity
  const [firstName, setFirstName] = useState(
    () => bilan?.prenom || targetExistingUser?.name?.split(' ')[0] || ''
  );
  const [lastName, setLastName] = useState(
    () => bilan?.nom || targetExistingUser?.name?.split(' ').slice(1).join(' ') || ''
  );
  
  // 2. Goal / Intensity
  const [dietIntensity, setDietIntensity] = useState<DietIntensity | null>(
    () => (targetExistingUser?.settings?.dietIntensity as DietIntensity) || bilanGoal || null
  );
  
  // 3. Biometrics
  const [gender, setGender] = useState<'M' | 'F' | null>(() => {
    if (targetExistingUser?.settings?.gender) return targetExistingUser.settings.gender;
    return bilanGender;
  });
  const [age, setAge] = useState<number | ''>(() => {
    if (targetExistingUser?.settings?.age) return targetExistingUser.settings.age;
    return bilanAge;
  });
  const [heightCm, setHeightCm] = useState<number | ''>(() => {
    if (targetExistingUser?.settings?.heightCm) return targetExistingUser.settings.heightCm;
    if (bilan?.tailleCm) return Number(bilan.tailleCm) || '';
    return '';
  });
  const [weightKg, setWeightKg] = useState<number | ''>(() => {
    if (targetExistingUser?.settings?.weightKg) return targetExistingUser.settings.weightKg;
    if (bilan?.poidsKg) return Number(bilan.poidsKg) || '';
    return '';
  });
  
  // 4. Activity
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    () => targetExistingUser?.settings?.activityLevel || bilanActivity || 'légèrement_actif'
  );
  const [trainingDays, setTrainingDays] = useState(() => {
    if (targetExistingUser?.settings?.trainingDaysPerWeek !== undefined) {
      return targetExistingUser.settings.trainingDaysPerWeek;
    }
    if (bilanTrainingDays !== null) return bilanTrainingDays;
    return 3;
  });
  
  // 5. Allergies / Exclusions
  const [dietaryExclusions, setDietaryExclusions] = useState<string[]>(() => {
    if (targetExistingUser?.settings?.dietaryExclusions?.length) {
      return targetExistingUser.settings.dietaryExclusions;
    }
    return mapBilanExclusions(bilan?.alimentationContraintes);
  });
  
  // 6. Rhythm
  const [mealsCount, setMealsCount] = useState<number>(() => targetExistingUser?.settings?.mealsCount || 3);
  const [snacksCount, setSnacksCount] = useState<number>(() => targetExistingUser?.settings?.snacksCount ?? 1);
  const [mealStructure, setMealStructure] = useState<'equilibres' | 'gros_repas' | 'petits_repas'>(
    () => targetExistingUser?.settings?.mealStructure || 'equilibres'
  );
  
  // 7. Preferences
  const [breakfastPreference, setBreakfastPreference] = useState<'salé' | 'sucré' | 'aucun'>(
    () => targetExistingUser?.settings?.breakfastPreference || 'sucré'
  );
  const [tastePreference, setTastePreference] = useState<'salé' | 'sucré' | 'les_deux'>(
    () => targetExistingUser?.settings?.tastePreference || 'les_deux'
  );
  const [foodSources, setFoodSources] = useState<'' | 'classic' | 'mixed'>(() => {
    const fs = targetExistingUser?.settings?.foodSources;
    if (fs === 'classic') return 'classic';
    if (fs === 'mixed' || fs === 'pmm') return 'mixed';
    return '';
  });
  const [pmmDistribution, setPmmDistribution] = useState<'' | 'midi_soir' | 'midi_only' | 'soir_only'>(
    () => targetExistingUser?.settings?.pmmDistribution || ''
  );
  const [pmmSavorySides, setPmmSavorySides] = useState<'non' | 'oui'>(
    () => targetExistingUser?.settings?.pmmSavorySides || 'non'
  );
  const [dessertPreference, setDessertPreference] = useState<'non' | 'oui'>(
    () => (targetExistingUser?.settings?.dessertPreference === 'oui' ? 'oui' : 'non')
  );
  const [dessertTypes, setDessertTypes] = useState<string[]>(
    () => targetExistingUser?.settings?.dessertTypes && targetExistingUser.settings.dessertTypes.length > 0 
      ? targetExistingUser.settings.dessertTypes 
      : ['fruits_frais']
  );
  const [dessertMeals, setDessertMeals] = useState<('Midi' | 'Soir')[]>(
    () => targetExistingUser?.settings?.dessertMeals && targetExistingUser.settings.dessertMeals.length > 0
      ? targetExistingUser.settings.dessertMeals
      : ['Midi']
  );
  
  // 8. Cooking Habits
  const [cookingDesire, setCookingDesire] = useState<'' | 'oui' | 'simple' | 'assemblage' | 'non'>(
    () => targetExistingUser?.settings?.cookingDesire || ''
  );
  const [mealPrepPreference, setMealPrepPreference] = useState<'' | 'instant' | 'plusieurs_portions' | 'plusieurs_jours' | 'non'>(
    () => targetExistingUser?.settings?.mealPrepPreference || ''
  );
  const [mealVariety] = useState<'different' | 'repetitif' | 'tres_repetitif'>(
    () => targetExistingUser?.settings?.mealVariety || 'repetitif'
  );
  
  // 9. Shops
  const [selectedShops, setSelectedShops] = useState<string[]>(
    () => (targetExistingUser?.settings?.shops?.length ? targetExistingUser.settings.shops : ['Général'])
  );
  
  // 10-14. Foods
  const [preferredFoods, setPreferredFoods] = useState<string[]>(
    () => targetExistingUser?.settings?.favoriteFoods || []
  );
  const [dislikedFoods, setDislikedFoods] = useState<string[]>(
    () => targetExistingUser?.settings?.dislikedFoods || []
  );
  
  const [isCalculating, setIsCalculating] = useState(false);
  const [expandedFamily, setExpandedFamily] = useState<string | null>(null);

  useEffect(() => {
    setExpandedFamily(null);
  }, [step]);
  
  // --- Options ---
  const exclusionOptions = [
    { id: 'sans_porc', label: 'Sans porc' },
    { id: 'sans_viande', label: 'Végétarien' },
    { id: 'sans_poisson', label: 'Sans poisson' },
    { id: 'sans_lactose', label: 'Sans lactose' },
    { id: 'sans_gluten', label: 'Sans gluten' },
  ];

  const shopOptions = [
    'Leclerc', 'Carrefour', 'Lidl', 'Intermarché', 'Auchan', 
    'Super U', 'Grand Frais', 'Biocoop', 'Aldi', 'Marché local', 'Général'
  ];

  const activityOptions = [
    { id: 'sédentaire', label: 'Sédentaire', desc: 'Bureau, très peu de marche au quotidien' },
    { id: 'légèrement_actif', label: 'Légèrement actif', desc: 'Marche régulière, déplacements modérés' },
    { id: 'actif', label: 'Actif', desc: 'Travail physique ou 10 000+ pas / jour' },
    { id: 'très_actif', label: 'Très actif', desc: 'Travail très physique toute la journée' }
  ];

  const displayFirstName = firstName.trim() || bilan?.prenom || targetExistingUser?.name?.split(' ')[0] || 'toi';

  const validateStep = () => {
    switch (step) {
      case 1: return targetExistingUser ? true : (firstName.trim() !== '' && lastName.trim() !== '');
      case 2: return dietIntensity !== null;
      case 3: return gender !== null && age !== '' && heightCm !== '' && weightKg !== '';
      case 4: return true;
      case 5: return true;
      case 6: return mealsCount > 0;
      case 7: return foodSources !== '' && (foodSources === 'classic' || pmmDistribution !== '');
      case 8: return cookingDesire !== '' && mealPrepPreference !== '';
      case 9: return selectedShops.length > 0;
      default: return true;
    }
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step === totalSteps) {
      calculateProfile();
    } else {
      // L'étape « habitudes d'achat » n'est plus posée : aliments génériques par défaut,
      // l'adhérent choisit ses enseignes plus tard depuis son espace s'il le souhaite.
      setStep(step + 1 === 9 ? 10 : step + 1);
    }
  };

  const handleBack = () => {
    if (skipWelcome && step === 2) {
      if (onBackToSport) onBackToSport();
      else onCancel();
      return;
    }
    if (step > 1) setStep(step - 1 === 9 ? 8 : step - 1);
    else onCancel();
  };

  const calculateProfile = () => {
    setIsCalculating(true);
    setStep(totalSteps + 1); 
    
    setTimeout(() => {
      let bmr = (10 * Number(weightKg)) + (6.25 * Number(heightCm)) - (5 * Number(age));
      bmr += gender === 'M' ? 5 : -161;
      
      const activityMultipliers = {
        'sédentaire': 1.2,
        'légèrement_actif': 1.375,
        'actif': 1.55,
        'très_actif': 1.725
      };
      
      const tdee = bmr * (activityMultipliers[activityLevel] || 1.375); 
      let targetKcal = tdee;
      
      let mappedGoal: Goal = 'maintien';
      
      if (dietIntensity === 'perte_rapide') {
        targetKcal -= 600;
        mappedGoal = 'sèche';
      } else if (dietIntensity === 'perte_durable') {
        targetKcal -= 350;
        mappedGoal = 'sèche';
      } else if (dietIntensity === 'maintien') {
        mappedGoal = 'maintien';
      } else if (dietIntensity === 'prise_masse') {
        targetKcal += 300;
        mappedGoal = 'prise_de_masse';
      } else if (dietIntensity === 'prise_masse_rapide') {
        targetKcal += 500;
        mappedGoal = 'prise_de_masse';
      }
      
      targetKcal = Math.round(targetKcal);
      
      const proteinTarget = Math.round(Number(weightKg) * 2.2);
      const fatsTarget = Math.round(Number(weightKg) * 1.0);
      const carbsTarget = Math.round((targetKcal - (proteinTarget * 4) - (fatsTarget * 9)) / 4);
      
      // Build allowedFoodIds honoring exact selections made via packs/checkboxes per macro category
      const compliantFoods = foods
        .filter(f => !isFoodExcluded(f, dietaryExclusions).excluded)
        .filter(f => !dislikedFoods.includes(f.id));

      const allowedSet = new Set<string>();
      const categories: ('Protéines' | 'Glucides' | 'Lipides' | 'FruitsLegumes')[] = [
        'Protéines',
        'Glucides',
        'Lipides',
        'FruitsLegumes'
      ];

      categories.forEach(cat => {
        const catCompliant = compliantFoods.filter(f => matchesFoodCategory(f, cat));
        const catChosen = catCompliant.filter(f => preferredFoods.includes(f.id));
        const toUse = catChosen.length > 0 ? catChosen : catCompliant;
        toUse.forEach(f => allowedSet.add(f.id));
      });

      // Keep any other explicitly chosen compliant food (e.g., milk alternatives)
      compliantFoods.forEach(f => {
        if (preferredFoods.includes(f.id)) allowedSet.add(f.id);
      });

      const finalAllowedFoods = allowedSet.size > 0
        ? Array.from(allowedSet)
        : compliantFoods.map(f => f.id);
      
      const finalSettings: UserSettings = {
        gender: gender || 'M', 
        age: Number(age), 
        bodyFatKnown: false, 
        heightCm: Number(heightCm), 
        weightKg: Number(weightKg), 
        mealsCount, 
        snacksCount, 
        tastePreference, 
        breakfastPreference, 
        pmmSavorySides: foodSources === 'mixed' ? pmmSavorySides : 'non',
        foodSources: foodSources || 'classic',
        pmmDistribution: foodSources === 'mixed' ? (pmmDistribution || 'midi_soir') : undefined,
        dessertPreference, 
        dessertTypes: dessertPreference === 'oui' ? dessertTypes : [],
        dessertMeals: dessertPreference === 'oui' ? dessertMeals : [],
        mealStructure,
        favoriteFoods: preferredFoods, 
        dislikedFoods,
        dietaryExclusions,
        cookingDesire: (cookingDesire || 'simple') as any,
        mealPrepPreference: (mealPrepPreference || 'instant') as any,
        mealVariety,
        kitchenEquipment: [],
        baseKcal: targetKcal, 
        proteinTarget, 
        carbsTarget: Math.max(0, carbsTarget), 
        fatsTarget,
        trainingDaysPerWeek: trainingDays,
        activityLevel,
        shops: selectedShops,
        dietIntensity: dietIntensity || 'maintien',
        allowedFoodIds: finalAllowedFoods,
        allowedPmmIds: foodSources === 'mixed' ? prepMyMeals.map(p => p.id) : [],
        allowedSupplementIds: supplements.map(s => s.id)
      };
      
      let finalUserObj: User;

      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 16);
      const staffRecipients = users.filter(u => u.role === 'admin' || u.role === 'coach');

      if (targetExistingUser) {
        const updatedFullName = `${firstName} ${lastName}`.trim() || targetExistingUser.name;
        finalUserObj = {
          ...targetExistingUser,
          name: updatedFullName,
          settings: finalSettings,
          objective: mappedGoal,
          status: 'pending',
          hasNatifFood: true,
          hasNutriCoaching: true,
          nutritionQuestionnaireStatus: 'envoye'
        };
        updateUser(targetExistingUser.id, {
          name: updatedFullName,
          settings: finalSettings,
          objective: mappedGoal,
          status: 'pending',
          hasNatifFood: true,
          hasNutriCoaching: true,
          nutritionQuestionnaireStatus: 'envoye'
        });

        const basePlan = { id: 'temp', dayType: 'Training', prepMyMealId: 'sans_pmm', wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0, painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0, huileOliveG: 0, omega3Dose: 0 };
        const pT = autoBalancePlan(
          {...basePlan, dayType: 'Training'} as any,
          finalSettings.baseKcal, finalSettings.proteinTarget, finalSettings.carbsTarget || 0, finalSettings.fatsTarget || 0,
          finalSettings.allowedFoodIds || foods.map(f=>f.id), foods, prepMyMeals, finalSettings
        );
        const pR = autoBalancePlan(
          {...basePlan, dayType: 'Repos'} as any,
          finalSettings.baseKcal, finalSettings.proteinTarget, finalSettings.carbsTarget || 0, finalSettings.fatsTarget || 0,
          finalSettings.allowedFoodIds || foods.map(f=>f.id), foods, prepMyMeals, finalSettings
        );
        
        updateMealPlan(`mp_${targetExistingUser.id}_Training_sans_pmm`, { ...pT, clientId: targetExistingUser.id });
        updateMealPlan(`mp_${targetExistingUser.id}_Repos_sans_pmm`, { ...pR, clientId: targetExistingUser.id });

        staffRecipients.forEach((staff, idx) => {
          addNotification({
            id: `notif_nutri_${Date.now()}_${idx}`,
            userId: staff.id,
            title: `Plan Natif Food à valider : ${updatedFullName}`,
            message: `${updatedFullName} a validé son questionnaire Natif Food (${finalSettings.baseKcal} kcal • P ${finalSettings.proteinTarget}g / G ${finalSettings.carbsTarget}g / L ${finalSettings.fatsTarget}g). Tout est paramétré et prêt à être vérifié et validé.`,
            date: nowStr,
            read: false,
            type: 'alert'
          });
        });

        addNotification({
          id: `notif_client_nutri_${Date.now()}`,
          userId: targetExistingUser.id,
          title: 'Questionnaire Natif Food validé !',
          message: "Merci d'avoir validé ton questionnaire ! Ton coach va maintenant vérifier et valider ton plan alimentaire Natif Food.",
          date: nowStr,
          read: false,
          type: 'info'
        });
      } else {
        const pin = generateActivationCode();
        const newUser: User = {
          id: uuidv4(),
          name: `${firstName} ${lastName}`.trim() || 'Nouvel Adhérent',
          email: `${(firstName || 'client').toLowerCase()}.${(lastName || 'natif').toLowerCase()}@example.com`,
          role: 'client',
          pin: pin,
          settings: finalSettings,
          objective: mappedGoal,
          status: 'pending',
          hasNatifBody: true,
          hasNatifTraining: true,
          hasNatifFood: true,
          hasNutriCoaching: true,
          sportQuestionnaireStatus: 'a_completer',
          nutritionQuestionnaireStatus: 'envoye'
        };
        
        addUser(newUser);
        
        const basePlan = { id: 'temp', dayType: 'Training', prepMyMealId: 'sans_pmm', wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0, painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0, huileOliveG: 0, omega3Dose: 0 };
        const pT = autoBalancePlan(
          {...basePlan, dayType: 'Training'} as any,
          finalSettings.baseKcal, finalSettings.proteinTarget, finalSettings.carbsTarget || 0, finalSettings.fatsTarget || 0,
          finalSettings.allowedFoodIds || foods.map(f=>f.id), foods, prepMyMeals, finalSettings
        );
        const pR = autoBalancePlan(
          {...basePlan, dayType: 'Repos'} as any,
          finalSettings.baseKcal, finalSettings.proteinTarget, finalSettings.carbsTarget || 0, finalSettings.fatsTarget || 0,
          finalSettings.allowedFoodIds || foods.map(f=>f.id), foods, prepMyMeals, finalSettings
        );
        
        updateMealPlan(`mp_${newUser.id}_Training_sans_pmm`, { ...pT, clientId: newUser.id });
        updateMealPlan(`mp_${newUser.id}_Repos_sans_pmm`, { ...pR, clientId: newUser.id });

        staffRecipients.forEach((staff, idx) => {
          addNotification({
            id: `notif_nutri_new_${Date.now()}_${idx}`,
            userId: staff.id,
            title: `Nouveau plan Natif Food à valider : ${newUser.name}`,
            message: `${newUser.name} a validé son questionnaire Natif Food (${finalSettings.baseKcal} kcal). Son plan alimentaire est prêt à être vérifié et validé.`,
            date: nowStr,
            read: false,
            type: 'alert'
          });
        });

        finalUserObj = newUser;
      }

      setFinishedUser(finalUserObj);
      setIsCalculating(false);
    }, 2200); 
  };

  const getProgress = () => ((Math.min(step, totalSteps) - 1) / (totalSteps - 1)) * 100;

  // Food Filter logic (Steps 10-14)
  const macroCategories = [
    { stepIndex: 10, title: 'Aliments à bannir', macro: 'All' as const, desc: "Ce que tu n'aimes pas ou ne veux JAMAIS manger (optionnel).", icon: <Flame className="w-6 h-6 text-orange-400" /> },
    { stepIndex: 11, title: 'Sources de Protéines', macro: 'Protéines' as const, desc: "Choisis un ou plusieurs packs, puis ajuste librement chaque aliment à l'unité.", icon: <Activity className="w-6 h-6 text-red-400" /> },
    { stepIndex: 12, title: 'Sources de Glucides', macro: 'Glucides' as const, desc: "Sélectionne tes packs de féculents & céréales, puis décoche ce que tu ne veux pas.", icon: <Apple className="w-6 h-6 text-amber-400" /> },
    { stepIndex: 13, title: 'Sources de Lipides', macro: 'Lipides' as const, desc: "Choisis tes packs (huiles, oléagineux, graines...) et ajuste à la carte.", icon: <Salad className="w-6 h-6 text-yellow-400" /> },
    { stepIndex: 14, title: 'Fruits & Légumes', macro: 'FruitsLegumes' as const, desc: "Les vitamines et fibres essentielles pour accompagner tes repas.", icon: <Apple className="w-6 h-6 text-emerald-400" /> },
  ];

  const currentMacroCat = macroCategories.find(c => c.stepIndex === step);
  const isDislikeStep = currentMacroCat?.macro === 'All';

  const filteredFoodsForPref = useMemo(() => {
    if (!currentMacroCat) return [];
    return foods.filter(f => {
      // 1. Dietary Exclusions (Vegetarian, No Pork, etc.)
      if (isFoodExcluded(f, dietaryExclusions).excluded) return false;
      
      // 2. Remove Disliked Foods if we are not in the "Bannir" step
      if (currentMacroCat.macro !== 'All' && dislikedFoods.includes(f.id)) return false;

      if (currentMacroCat.macro === 'All') return true;
      return matchesFoodCategory(f, currentMacroCat.macro);
    });
  }, [foods, dietaryExclusions, dislikedFoods, currentMacroCat]);

  // Resolve interactive packs for the current macro step (filtered by exclusions & banned foods)
  const resolvedStepPacks = useMemo(() => {
    const packs = WIZARD_PACKS_BY_STEP[step] || [];
    if (packs.length === 0) return [];

    return packs
      .map(pack => {
        const matched = filteredFoodsForPref.filter(food => {
          const foodText = normalizeText(`${food.name} ${food.searchName || ''}`);
          const kwMatch = pack.keywords.some(kw => foodText.includes(normalizeText(kw)));
          const famMatch = pack.families ? pack.families.includes(food.family || '') : false;
          return kwMatch || famMatch;
        });
        return {
          ...pack,
          foods: matched
        };
      })
      .filter(p => p.foods.length > 0);
  }, [step, filteredFoodsForPref]);

  const packFoodIdsSet = useMemo(() => {
    const s = new Set<string>();
    resolvedStepPacks.forEach(p => p.foods.forEach(f => s.add(f.id)));
    return s;
  }, [resolvedStepPacks]);

  const handleTogglePack = (packFoods: Food[]) => {
    const ids = packFoods.map(f => f.id);
    const allSelected = ids.every(id => preferredFoods.includes(id));
    if (allSelected) {
      setPreferredFoods(prev => prev.filter(id => !ids.includes(id)));
    } else {
      setPreferredFoods(prev => Array.from(new Set([...prev, ...ids])));
    }
  };

  // Recommended / visible directly below packs: all foods from packs + already selected foods + top staples
  const recommendedKeywords = [
    'poulet', 'dinde', 'oeuf', 'œuf', 'boeuf', 'bœuf', 'veau', 'saumon', 'thon', 'cabillaud', 'colin', 'maquereau', 'sardine', 'crevette', 'skyr', 'fromage blanc', 'tofu', 'tempeh',
    'riz', 'avoine', 'patate', 'pomme de terre', 'quinoa', 'lentilles', 'pois chiches', 'haricots rouges', 'sarrasin', 'semoule', 'pates', 'pâtes', 'wrap', 'galettes de riz',
    'huile', 'amande', 'cacahuete', 'cacahuète', 'avocat', 'noix', 'noisette', 'chia', 'lin',
    'brocoli', 'haricot', 'courgette', 'epinard', 'épinard', 'mache', 'mâche', 'roquette', 'tomate', 'concombre', 'carotte', 'poivron', 'banane', 'pomme', 'poire', 'kiwi', 'orange', 'fruits rouges', 'fraise', 'framboise', 'myrtille'
  ];

  const isFeaturedFood = (food: Food) => {
    if (packFoodIdsSet.has(food.id) || preferredFoods.includes(food.id)) return true;
    const n = normalizeText(food.name);
    return recommendedKeywords.some(kw => n.includes(normalizeText(kw)));
  };

  const featuredFoods = useMemo(() => {
    if (isDislikeStep) return [];
    return filteredFoodsForPref.filter(isFeaturedFood);
  }, [filteredFoodsForPref, isDislikeStep, packFoodIdsSet, preferredFoods]);

  const otherFoods = useMemo(() => {
    if (isDislikeStep) return filteredFoodsForPref;
    return filteredFoodsForPref.filter(f => !isFeaturedFood(f));
  }, [filteredFoodsForPref, isDislikeStep, packFoodIdsSet, preferredFoods]);

  const foodFamilies = useMemo(() => {
    const familyToMacro: Record<string, string> = {};
    otherFoods.forEach(f => {
      if (f.family && !familyToMacro[f.family]) {
        familyToMacro[f.family] = f.dominantMacro || 'Z';
      }
    });
    const fams = new Set(otherFoods.map(f => f.family).filter(Boolean) as string[]);
    const macroOrder: Record<string, number> = { 'Protéines': 1, 'Glucides': 2, 'Lipides': 3 };
    return Array.from(fams).sort((a, b) => {
      const macroA = macroOrder[familyToMacro[a]] || 4;
      const macroB = macroOrder[familyToMacro[b]] || 4;
      if (macroA !== macroB) return macroA - macroB;
      return a.localeCompare(b);
    });
  }, [otherFoods]);

  const selectedInCurrentStepCount = useMemo(() => {
    if (isDislikeStep) return dislikedFoods.length;
    return filteredFoodsForPref.filter(f => preferredFoods.includes(f.id)).length;
  }, [isDislikeStep, dislikedFoods, filteredFoodsForPref, preferredFoods]);

  const renderFoodItem = (food: Food) => {
    const isSelected = isDislikeStep ? dislikedFoods.includes(food.id) : preferredFoods.includes(food.id);
    
    return (
      <label 
        key={food.id} 
        className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all cursor-pointer ${
          isSelected
            ? (isDislikeStep ? 'bg-red-500/10 border-red-500/50' : 'bg-emerald-500/10 border-emerald-500/50')
            : 'bg-zinc-900/50 border-zinc-800/80 hover:border-zinc-700'
        }`}
      >
        <div className="flex items-center w-full gap-3">
          <input 
            type="checkbox"
            checked={isSelected}
            onChange={() => {
              if (isDislikeStep) {
                if (isSelected) setDislikedFoods(dislikedFoods.filter(id => id !== food.id));
                else setDislikedFoods([...dislikedFoods, food.id]);
              } else {
                if (isSelected) setPreferredFoods(preferredFoods.filter(id => id !== food.id));
                else setPreferredFoods([...preferredFoods, food.id]);
              }
            }}
            className={`w-5 h-5 rounded-md shrink-0 focus:ring-offset-0 ${
              isDislikeStep
                ? 'text-red-500 border-red-500/50 bg-red-950/20'
                : 'text-emerald-500 border-emerald-500/50 bg-emerald-950/20'
            }`}
          />
          <div className="flex-1 min-w-0">
            <span className={`font-bold block truncate text-sm sm:text-base ${
              isSelected ? (isDislikeStep ? 'text-red-400' : 'text-emerald-300') : 'text-zinc-100'
            }`}>
              {food.name}
            </span>
          </div>
        </div>
      </label>
    );
  };

  return (
    <div className="fixed inset-0 bg-zinc-950 z-50 flex flex-col items-center overflow-y-auto font-sans">
      
      {/* HEADER & PROGRESS */}
      {step <= totalSteps && (
        <div className="w-full max-w-3xl mx-auto pt-8 px-6 pb-4 sticky top-0 bg-zinc-950/90 backdrop-blur-xl z-20">
          <div className="flex justify-between items-center mb-4">
            <button onClick={handleBack} className="p-2 -ml-2 text-zinc-400 hover:text-white transition-colors rounded-full hover:bg-zinc-900">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <span className="text-zinc-500 font-bold text-xs tracking-widest uppercase">
              {unifiedFlow ? 'Partie 2 / 2 • Natif Food' : 'Natif Body • Natif Food'}
            </span>
            <div className="w-6" /> 
          </div>
          <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden w-full">
            <div className="h-full bg-emerald-500 transition-all duration-500 ease-out" style={{ width: `${getProgress()}%` }} />
          </div>
        </div>
      )}

      {/* CONTENT */}
      <div className="flex-1 w-full max-w-2xl mx-auto px-6 py-8 flex flex-col min-h-[600px]">
        <div key={step} className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500">
          
          {/* STEP 1: Personalized Welcome (existing member) OR Name entry (standalone) */}
          {step === 1 && (
            targetExistingUser ? (
              <div className="flex-1 flex flex-col justify-center space-y-7">
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-black uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Dernière petite étape avant de finir</span>
                  </div>
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl mx-auto flex items-center justify-center border border-emerald-500/25 shadow-[0_0_30px_rgba(16,185,129,0.18)]">
                    <Utensils className="w-10 h-10 text-emerald-400" />
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                    Bienvenue <span className="text-emerald-400">{displayFirstName}</span> chez Natif Body !
                  </h1>
                </div>

                <div className="bg-zinc-900/60 border border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-4 max-w-xl mx-auto w-full text-center shadow-xl">
                  <p className="text-zinc-200 text-base sm:text-lg leading-relaxed font-medium">
                    Pour finaliser ton inscription et démarrer au mieux ton accompagnement, j'ai besoin d'avoir quelques réponses sur ta façon de t'alimenter afin de te fournir ton plan alimentaire 100% personnalisé.
                  </p>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    Ça ne prend que 2 minutes — les informations de ton bilan de forme sont déjà pré-remplies pour aller encore plus vite !
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-zinc-800/80 text-left">
                    <div className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-xs font-bold text-zinc-300">Bilan déjà pré-rempli</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 flex items-center gap-2.5">
                      <PackageCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-xs font-bold text-zinc-300">Packs aliments rapides</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-zinc-950/70 border border-zinc-800/80 flex items-center gap-2.5">
                      <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="text-xs font-bold text-zinc-300">Validé par ton coach</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center space-y-8">
                <div className="text-center space-y-4">
                  <div className="w-24 h-24 bg-emerald-500/10 rounded-3xl mx-auto flex items-center justify-center mb-8 border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
                    <Sparkles className="w-12 h-12 text-emerald-500" />
                  </div>
                  <h1 className="text-4xl font-black text-white tracking-tight">Bienvenue chez Natif Body !</h1>
                  <p className="text-zinc-400 text-lg font-medium">Comment dois-je t'appeler ?</p>
                </div>
                <div className="space-y-4 pt-4 max-w-md mx-auto w-full">
                  <input 
                    type="text" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Ton prénom"
                    className="w-full bg-zinc-900/50 border-2 border-zinc-800 text-white text-xl font-bold rounded-2xl px-6 py-5 focus:outline-none focus:border-emerald-500 transition-all text-center"
                  />
                  <input 
                    type="text" value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Ton nom"
                    className="w-full bg-zinc-900/50 border-2 border-zinc-800 text-white text-xl font-bold rounded-2xl px-6 py-5 focus:outline-none focus:border-emerald-500 transition-all text-center"
                  />
                </div>
              </div>
            )
          )}

          {/* STEP 2: Goal Intensity */}
          {step === 2 && (
            <div className="flex-1 flex flex-col justify-center space-y-6 py-4">
              <div className="text-center space-y-2 mb-2 shrink-0">
                <h2 className="text-3xl font-black text-white tracking-tight">Ton Objectif</h2>
                <p className="text-zinc-400 font-medium">Choisis la stratégie qui te correspond le mieux.</p>
                {bilanGoal && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Pré-sélectionné depuis ton Bilan de Forme ({bilan?.objectifPrioritaire})
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 gap-4 max-w-lg mx-auto w-full overflow-y-auto pr-2 custom-scrollbar">
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-orange-500 uppercase tracking-wider pl-2 flex items-center"><Flame className="w-4 h-4 mr-1"/> Perte de poids</h3>
                  <button onClick={() => setDietIntensity('perte_rapide')} className={`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left ${dietIntensity === 'perte_rapide' ? 'bg-orange-500/10 border-orange-500 text-orange-400' : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'}`}>
                    <div className={`text-lg ${dietIntensity === 'perte_rapide' ? 'text-orange-400' : 'text-zinc-100'}`}>Sèche stricte / Perte rapide</div>
                    <div className="text-sm font-medium opacity-70 text-zinc-400">Déficit calorique important pour un résultat à court terme. Adapté pour une perte rapide, plus exigeant.</div>
                  </button>
                  <button onClick={() => setDietIntensity('perte_durable')} className={`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left ${dietIntensity === 'perte_durable' ? 'bg-orange-500/10 border-orange-500 text-orange-400' : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'}`}>
                    <div className={`text-lg ${dietIntensity === 'perte_durable' ? 'text-orange-400' : 'text-zinc-100'}`}>Perte de poids durable</div>
                    <div className="text-sm font-medium opacity-70 text-zinc-400">Rythme sain et progressif, sans frustration excessive. Idéal pour t'affiner sur le long terme tout en gardant de l'énergie.</div>
                  </button>
                </div>

                <div className="space-y-3 mt-2">
                  <h3 className="text-xs font-bold text-blue-500 uppercase tracking-wider pl-2 flex items-center"><Shield className="w-4 h-4 mr-1"/> Maintien</h3>
                  <button onClick={() => setDietIntensity('maintien')} className={`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left ${dietIntensity === 'maintien' ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'}`}>
                    <div className={`text-lg ${dietIntensity === 'maintien' ? 'text-blue-400' : 'text-zinc-100'}`}>Maintien & Recomposition</div>
                    <div className="text-sm font-medium opacity-70 text-zinc-400">Garder ton poids actuel, stabiliser ton métabolisme ou t'affiner doucement en fonction de l'entraînement.</div>
                  </button>
                </div>

                <div className="space-y-3 mt-2">
                  <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-wider pl-2 flex items-center"><Dumbbell className="w-4 h-4 mr-1"/> Prise de masse</h3>
                  <button onClick={() => setDietIntensity('prise_masse')} className={`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left ${dietIntensity === 'prise_masse' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'}`}>
                    <div className={`text-lg ${dietIntensity === 'prise_masse' ? 'text-emerald-400' : 'text-zinc-100'}`}>Prise de masse contrôlée</div>
                    <div className="text-sm font-medium opacity-70 text-zinc-400">Surplus léger pour construire du muscle tout en limitant la prise de gras.</div>
                  </button>
                  <button onClick={() => setDietIntensity('prise_masse_rapide')} className={`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left ${dietIntensity === 'prise_masse_rapide' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'}`}>
                    <div className={`text-lg ${dietIntensity === 'prise_masse_rapide' ? 'text-emerald-400' : 'text-zinc-100'}`}>Prise de masse agressive</div>
                    <div className="text-sm font-medium opacity-70 text-zinc-400">Surplus calorique important pour maximiser le poids et la force rapidement.</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Biometrics */}
          {step === 3 && (
            <div className="flex-1 flex flex-col justify-center space-y-7">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Ta Morphologie</h2>
                <p className="text-zinc-400 font-medium">Nécessaire pour calculer précisément tes besoins caloriques.</p>
                {(bilanGender || bilanAge !== '') && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {[bilanGender && 'Sexe', bilanAge !== '' && 'Âge calculé'].filter(Boolean).join(' & ')} pré-rempli depuis ton Bilan de Forme
                  </span>
                )}
              </div>
              <div className="space-y-6 max-w-md mx-auto w-full">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Sexe</span>
                    {bilanGender && (
                      <span className="text-[11px] font-semibold text-emerald-400">Depuis ton bilan</span>
                    )}
                  </div>
                  <div className="flex gap-4">
                    <button onClick={() => setGender('M')} className={`flex-1 py-4 rounded-2xl font-bold transition-all border-2 ${gender === 'M' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:border-zinc-700'}`}>Homme</button>
                    <button onClick={() => setGender('F')} className={`flex-1 py-4 rounded-2xl font-bold transition-all border-2 ${gender === 'F' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:border-zinc-700'}`}>Femme</button>
                  </div>
                </div>
                <div className="relative">
                  <label className="absolute -top-3 left-4 bg-zinc-950 px-2 text-xs font-bold text-emerald-500 uppercase tracking-wider">
                    Âge {bilanAge !== '' ? '• calculé automatiquement' : ''}
                  </label>
                  <input type="number" value={age} onChange={e => setAge(e.target.value ? Number(e.target.value) : '')} placeholder="ex: 28" className="w-full bg-zinc-900/50 border-2 border-zinc-800 rounded-2xl px-6 py-5 text-xl font-bold text-white focus:outline-none focus:border-emerald-500" />
                  <span className="absolute right-6 top-6 text-zinc-500 font-bold">ans</span>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <label className="absolute -top-3 left-4 bg-zinc-950 px-2 text-xs font-bold text-emerald-500 uppercase tracking-wider">Ton poids</label>
                    <input type="number" value={weightKg} onChange={e => setWeightKg(e.target.value ? Number(e.target.value) : '')} placeholder="ex: 75" className="w-full bg-zinc-900/50 border-2 border-zinc-800 rounded-2xl px-6 py-5 text-xl font-bold text-white focus:outline-none focus:border-emerald-500" />
                    <span className="absolute right-6 top-6 text-zinc-500 font-bold">kg</span>
                  </div>
                  <div className="flex-1 relative">
                    <label className="absolute -top-3 left-4 bg-zinc-950 px-2 text-xs font-bold text-emerald-500 uppercase tracking-wider">Ta taille</label>
                    <input type="number" value={heightCm} onChange={e => setHeightCm(e.target.value ? Number(e.target.value) : '')} placeholder="ex: 180" className="w-full bg-zinc-900/50 border-2 border-zinc-800 rounded-2xl px-6 py-5 text-xl font-bold text-white focus:outline-none focus:border-emerald-500" />
                    <span className="absolute right-6 top-6 text-zinc-500 font-bold">cm</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Activity */}
          {step === 4 && (
            <div className="flex-1 flex flex-col justify-center space-y-7">
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Ton Mode de vie</h2>
                <p className="text-zinc-400 font-medium">Quelle est ta dépense physique au quotidien ?</p>
                {(bilanActivity || bilanTrainingDays !== null) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Pré-rempli depuis ton Bilan de Forme (modifiable si besoin)
                  </span>
                )}
              </div>
              <div className="space-y-7 max-w-md mx-auto w-full">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Activité au quotidien</label>
                    {bilanActivity && <span className="text-[11px] font-semibold text-emerald-400">Depuis ton bilan</span>}
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {activityOptions.map(opt => (
                      <button key={opt.id} onClick={() => setActivityLevel(opt.id as ActivityLevel)} className={`p-4 text-left rounded-2xl transition-all border-2 ${activityLevel === opt.id ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                        <div className={`font-bold mb-1 ${activityLevel === opt.id ? 'text-emerald-400' : 'text-zinc-100'}`}>{opt.label}</div>
                        <div className="text-xs text-zinc-400">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Jours de sport par semaine</label>
                    {bilanTrainingDays !== null && <span className="text-[11px] font-semibold text-emerald-400">Depuis ton bilan ({bilanTrainingDays}j)</span>}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[0,1,2,3,4,5,6,7].map(n => (
                      <button key={n} onClick={() => setTrainingDays(n)} className={`py-4 rounded-xl font-bold transition-all border-2 ${trainingDays === n ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100'}`}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Allergies */}
          {step === 5 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Régimes & Allergies</h2>
                <p className="text-zinc-400 font-medium">Sélectionne tes contraintes alimentaires majeures (ou passe à l'étape suivante si aucune).</p>
              </div>
              <div className="flex flex-wrap gap-4 justify-center max-w-lg mx-auto w-full">
                {exclusionOptions.map(ex => {
                  const isSelected = dietaryExclusions.includes(ex.id);
                  return (
                    <button key={ex.id} onClick={() => {
                        if (isSelected) setDietaryExclusions(dietaryExclusions.filter(id => id !== ex.id));
                        else setDietaryExclusions([...dietaryExclusions, ex.id]);
                      }}
                      className={`px-6 py-4 rounded-2xl text-lg font-bold transition-all border-2 ${isSelected ? 'border-red-500 bg-red-500/10 text-red-400 scale-[1.02]' : 'border-zinc-800 bg-zinc-900/50 text-zinc-100 hover:border-zinc-700'}`}
                    >
                      {ex.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 6: Rhythm */}
          {step === 6 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Rythme de tes repas</h2>
                <p className="text-zinc-400 font-medium">Comment répartis-tu tes journées ?</p>
              </div>
              <div className="space-y-8 max-w-md mx-auto w-full">
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Repas principaux</label>
                  <div className="grid grid-cols-4 gap-3">
                    {[2, 3, 4, 5].map(num => (
                      <button key={num} onClick={() => setMealsCount(num)} className={`py-4 rounded-2xl font-bold text-lg transition-all border-2 ${mealsCount === num ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:border-zinc-700'}`}>{num}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Collations</label>
                  <div className="grid grid-cols-4 gap-3">
                    {[0, 1, 2, 3].map(num => (
                      <button key={num} onClick={() => setSnacksCount(num)} className={`py-4 rounded-2xl font-bold text-lg transition-all border-2 ${snacksCount === num ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:border-zinc-700'}`}>{num}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Structure calorique</label>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => setMealStructure('equilibres')} className={`p-4 text-left rounded-2xl transition-all border-2 ${mealStructure === 'equilibres' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold mb-1 ${mealStructure === 'equilibres' ? 'text-emerald-400' : 'text-zinc-100'}`}>Équilibrée (Classique)</div><div className="text-xs text-zinc-400">Calories réparties uniformément.</div>
                    </button>
                    <button onClick={() => setMealStructure('gros_repas')} className={`p-4 text-left rounded-2xl transition-all border-2 ${mealStructure === 'gros_repas' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold mb-1 ${mealStructure === 'gros_repas' ? 'text-emerald-400' : 'text-zinc-100'}`}>Gros repas</div><div className="text-xs text-zinc-400">Repas denses, collations légères.</div>
                    </button>
                    <button onClick={() => setMealStructure('petits_repas')} className={`p-4 text-left rounded-2xl transition-all border-2 ${mealStructure === 'petits_repas' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold mb-1 ${mealStructure === 'petits_repas' ? 'text-emerald-400' : 'text-zinc-100'}`}>Petits repas & Grosses collations</div><div className="text-xs text-zinc-400">Privilégie le fractionnement structuré.</div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Preferences */}
          {step === 7 && (
            <div className="flex-1 flex flex-col justify-start space-y-6 py-4 overflow-y-auto pr-2 custom-scrollbar max-h-[70vh]">
              <div className="text-center space-y-2 mb-2">
                <h2 className="text-3xl font-black text-white tracking-tight">Tes Préférences</h2>
                <p className="text-zinc-400 font-medium">Définis la composition de tes repas et accompagnements.</p>
              </div>

              <div className="space-y-6 max-w-lg mx-auto w-full">
                {/* Petit-déjeuner */}
                <div className="space-y-2">
                  <label className="text-zinc-400 font-bold text-xs uppercase tracking-wider flex items-center gap-2"><Coffee className="w-4 h-4 text-emerald-400"/> Petit-déjeuner</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['sucré', 'salé', 'aucun'].map(v => (
                      <button key={v} onClick={() => setBreakfastPreference(v as any)} className={`py-3.5 rounded-2xl font-bold text-sm capitalize transition-all border-2 ${breakfastPreference === v ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:border-zinc-700'}`}>{v}</button>
                    ))}
                  </div>
                </div>

                {/* Plats principaux */}
                <div className="space-y-2">
                  <label className="text-zinc-400 font-bold text-xs uppercase tracking-wider flex items-center gap-2"><Utensils className="w-4 h-4 text-emerald-400"/> Plats principaux</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['sucré', 'salé', 'les_deux'].map(v => (
                      <button key={v} onClick={() => setTastePreference(v as any)} className={`py-3.5 rounded-2xl font-bold text-sm capitalize transition-all border-2 ${tastePreference === v ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:border-zinc-700'}`}>{v.replace('_', ' ')}</button>
                    ))}
                  </div>
                </div>

                {/* QUESTION 1: Cuisine maison ou Prep My Meal */}
                <div className="space-y-3 pt-2 border-t border-zinc-800">
                  <label className="text-zinc-300 font-bold text-sm leading-snug block">
                    1. Comment veux-tu t'organiser pour tes repas ?
                  </label>
                  <div className="grid grid-cols-1 gap-2.5">
                    {[
                      { id: 'classic', titre: 'Je cuisine tous mes repas moi-même', desc: 'Ton plan est construit uniquement avec des aliments à cuisiner ou assembler.' },
                      { id: 'mixed', titre: 'Je cuisine + des plats Prep My Meal', desc: 'Des plats déjà cuisinés, équilibrés et riches en protéines, livrés chez toi : on les intègre à ton plan en plus de tes repas maison.' },
                    ].map(o => (
                      <button
                        type="button"
                        key={o.id}
                        onClick={() => setFoodSources(o.id as any)}
                        className={`p-4 text-left rounded-2xl transition-all border-2 flex items-start gap-3 ${
                          foodSources === o.id ? 'bg-emerald-500/10 border-emerald-500' : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <span className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${foodSources === o.id ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-600'}`}>
                          {foodSources === o.id && <CheckCircle2 className="w-4 h-4 text-zinc-950" />}
                        </span>
                        <span>
                          <span className={`font-bold text-sm block ${foodSources === o.id ? 'text-emerald-300' : 'text-zinc-100'}`}>{o.titre}</span>
                          <span className="text-xs text-zinc-400 mt-0.5 block">{o.desc}</span>
                        </span>
                      </button>
                    ))}
                  </div>

                  {foodSources === 'mixed' && (
                    <div className="bg-zinc-900/70 border border-emerald-500/25 rounded-2xl p-4 space-y-4">
                      <div className="text-xs text-zinc-300 leading-relaxed">
                        Tu pourras commander tes plats quand tu veux sur le site de Prep My Meal, ce n'est pas obligatoire pour valider ton questionnaire.
                        <a href={PREP_MY_MEAL.url} target="_blank" rel="noopener noreferrer" className="block mt-2 font-bold text-emerald-400 hover:text-emerald-300 underline underline-offset-2">
                          Découvrir Prep My Meal →
                        </a>
                        {PREP_MY_MEAL.referralCode && (
                          <span className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
                            Code de parrainage Natif Body : <span className="font-mono tracking-wider text-white">{PREP_MY_MEAL.referralCode}</span>
                          </span>
                        )}
                      </div>

                      <div className="space-y-2">
                        <span className="text-zinc-300 font-bold text-xs uppercase tracking-wider block">Sur quels repas veux-tu un plat Prep My Meal ?</span>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'midi_only', label: 'Le midi' },
                            { id: 'soir_only', label: 'Le soir' },
                            { id: 'midi_soir', label: 'Midi et soir' },
                          ].map(d => (
                            <button
                              type="button"
                              key={d.id}
                              onClick={() => setPmmDistribution(d.id as any)}
                              className={`py-3 rounded-xl text-sm font-bold border-2 transition-all ${
                                pmmDistribution === d.id ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300' : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                              }`}
                            >
                              {d.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-zinc-300 font-bold text-xs uppercase tracking-wider block">Avec ton plat Prep My Meal, veux-tu un accompagnement ?</span>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'non', label: 'Non, le plat seul', desc: 'Le plat suffit' },
                            { id: 'oui', label: 'Oui', desc: 'Légumes ou féculent en plus' },
                          ].map(o => (
                            <button
                              type="button"
                              key={o.id}
                              onClick={() => setPmmSavorySides(o.id as any)}
                              className={`p-3 text-left rounded-xl border-2 transition-all ${
                                pmmSavorySides === o.id ? 'bg-emerald-500/10 border-emerald-500' : 'bg-zinc-950/60 border-zinc-800 hover:border-zinc-700'
                              }`}
                            >
                              <span className={`text-sm font-bold block ${pmmSavorySides === o.id ? 'text-emerald-300' : 'text-zinc-100'}`}>{o.label}</span>
                              <span className="text-[11px] text-zinc-400">{o.desc}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* QUESTION 2: Dessert */}
                <div className="space-y-2.5 pt-2 border-t border-zinc-800">
                  <label className="text-zinc-300 font-bold text-sm leading-snug block">
                    2. Souhaites-tu avoir un dessert après certains repas ?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDessertPreference('non')}
                      className={`p-4 text-left rounded-2xl transition-all border-2 ${
                        dessertPreference === 'non'
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                          : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <div className="font-bold text-sm">Non, aucun dessert</div>
                      <div className="text-xs text-zinc-400 mt-0.5">Par défaut, aucun dessert ne sera ajouté au plan.</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setDessertPreference('oui')}
                      className={`p-4 text-left rounded-2xl transition-all border-2 ${
                        dessertPreference === 'oui'
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300'
                          : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <div className="font-bold text-sm">Oui, intégrer un dessert</div>
                      <div className="text-xs text-zinc-400 mt-0.5">Selon tes préférences et objectifs.</div>
                    </button>
                  </div>
                </div>

                {/* QUESTION 3: Dessert Types and Meals (si oui) */}
                {dessertPreference === 'oui' && (
                  <div className="space-y-4 p-4 rounded-2xl bg-zinc-950/80 border border-emerald-500/30 animate-in fade-in duration-300">
                    <label className="text-emerald-400 font-bold text-sm leading-snug block">
                      3. Quels types de desserts apprécies-tu et à quels repas ?
                    </label>

                    <div className="space-y-2">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">Types de desserts appréciés :</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {[
                          { id: 'fruits_frais', label: 'Fruits frais de saison (ex: banane, fruits rouges)' },
                          { id: 'skyr_laitage', label: 'Skyr, fromage blanc ou yaourt nature' },
                          { id: 'compote', label: 'Compote sans sucre ajouté' },
                          { id: 'chocolat_noir', label: 'Chocolat noir 70%+' }
                        ].map(dt => {
                          const isChecked = dessertTypes.includes(dt.id);
                          return (
                            <button
                              key={dt.id}
                              type="button"
                              onClick={() => {
                                if (isChecked) {
                                  if (dessertTypes.length > 1) {
                                    setDessertTypes(dessertTypes.filter(t => t !== dt.id));
                                  }
                                } else {
                                  setDessertTypes([...dessertTypes, dt.id]);
                                }
                              }}
                              className={`p-3 text-left rounded-xl text-xs font-medium border transition-colors ${
                                isChecked
                                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold'
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                              }`}
                            >
                              ✓ {dt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                      <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider block">À quels repas souhaites-tu un dessert ?</span>
                      <div className="grid grid-cols-2 gap-2">
                        {(['Midi', 'Soir'] as const).map(m => {
                          const isChecked = dessertMeals.includes(m);
                          return (
                            <button
                              key={m}
                              type="button"
                              onClick={() => {
                                if (isChecked) {
                                  if (dessertMeals.length > 1) {
                                    setDessertMeals(dessertMeals.filter(x => x !== m));
                                  }
                                } else {
                                  setDessertMeals([...dessertMeals, m]);
                                }
                              }}
                              className={`p-3 text-center rounded-xl text-xs font-bold border transition-colors ${
                                isChecked
                                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                              }`}
                            >
                              {m === 'Midi' ? 'Déjeuner (Midi)' : 'Dîner (Soir)'} {isChecked ? '✓' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 8: Cooking */}
          {step === 8 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Cuisine & Organisation</h2>
                <p className="text-zinc-400 font-medium">Combien de temps veux-tu passer en cuisine ?</p>
              </div>
              <div className="space-y-8 max-w-md mx-auto w-full">
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Aimes-tu cuisiner ?</label>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => setCookingDesire('oui')} className={`p-4 text-left rounded-2xl transition-all border-2 ${cookingDesire === 'oui' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold ${cookingDesire === 'oui' ? 'text-emerald-400' : 'text-zinc-100'}`}>Oui, j'adore ça</div>
                    </button>
                    <button onClick={() => setCookingDesire('simple')} className={`p-4 text-left rounded-2xl transition-all border-2 ${cookingDesire === 'simple' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold ${cookingDesire === 'simple' ? 'text-emerald-400' : 'text-zinc-100'}`}>Oui, mais des choses simples</div>
                    </button>
                    <button onClick={() => setCookingDesire('assemblage')} className={`p-4 text-left rounded-2xl transition-all border-2 ${cookingDesire === 'assemblage' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold ${cookingDesire === 'assemblage' ? 'text-emerald-400' : 'text-zinc-100'}`}>Assemblage rapide (sans vraie cuisson)</div>
                    </button>
                    <button onClick={() => setCookingDesire('non')} className={`p-4 text-left rounded-2xl transition-all border-2 ${cookingDesire === 'non' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold ${cookingDesire === 'non' ? 'text-emerald-400' : 'text-zinc-100'}`}>Non (Repas tout prêts)</div>
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Quand cuisines-tu tes repas ?</label>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => setMealPrepPreference('instant')} className={`p-4 text-left rounded-2xl transition-all border-2 ${mealPrepPreference === 'instant' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold ${mealPrepPreference === 'instant' ? 'text-emerald-400' : 'text-zinc-100'}`}>Je cuisine pour le repas même</div>
                      <div className="text-xs text-zinc-400 mt-0.5">Ton plan te propose des recettes rapides à faire au moment de manger.</div>
                    </button>
                    <button onClick={() => setMealPrepPreference('plusieurs_portions')} className={`p-4 text-left rounded-2xl transition-all border-2 ${mealPrepPreference === 'plusieurs_portions' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold ${mealPrepPreference === 'plusieurs_portions' ? 'text-emerald-400' : 'text-zinc-100'}`}>Je prépare pour 2-3 repas en avance</div>
                      <div className="text-xs text-zinc-400 mt-0.5">Tu cuisines en plus grande quantité : ton plan t'indique quoi doubler pour les repas suivants.</div>
                    </button>
                    <button onClick={() => setMealPrepPreference('plusieurs_jours')} className={`p-4 text-left rounded-2xl transition-all border-2 ${mealPrepPreference === 'plusieurs_jours' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}`}>
                      <div className={`font-bold ${mealPrepPreference === 'plusieurs_jours' ? 'text-emerald-400' : 'text-zinc-100'}`}>Je prépare une fois pour toute la semaine</div>
                      <div className="text-xs text-zinc-400 mt-0.5">Une session de cuisine (ex. le dimanche) : ton plan te donne la liste à préparer pour plusieurs jours.</div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: Shops (Kitchen Equipment step removed) */}
          {step === 9 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Tes habitudes d'achat</h2>
                <p className="text-zinc-400 font-medium">Dans quelles enseignes fais-tu tes courses ?</p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 max-w-2xl mx-auto w-full">
                {shopOptions.map(shop => {
                  const isSelected = selectedShops.includes(shop);
                  return (
                    <button key={shop} onClick={() => {
                        if (isSelected) setSelectedShops(selectedShops.filter(s => s !== shop));
                        else setSelectedShops([...selectedShops, shop]);
                      }}
                      className={`p-4 rounded-2xl text-left font-bold transition-all border-2 flex items-center justify-between ${isSelected ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100'}`}
                    >
                      {shop}
                      {isSelected && <CheckCircle2 className="w-5 h-5" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEPS 10-14: Dislikes + Food Packs & Fine-tuning */}
          {step >= 10 && step <= 14 && currentMacroCat && (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              <div className="text-center space-y-2 mb-5 shrink-0">
                <div className="flex justify-center mb-3">
                  <div className="w-14 h-14 bg-zinc-900 rounded-2xl flex items-center justify-center border border-zinc-800 shadow-lg">
                    {currentMacroCat.icon}
                  </div>
                </div>
                <h2 className="text-3xl font-black text-white tracking-tight">{currentMacroCat.title}</h2>
                <p className="text-zinc-400 font-medium text-sm">
                  {currentMacroCat.desc}
                </p>
                {!isDislikeStep && selectedInCurrentStepCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {selectedInCurrentStepCount} aliment{selectedInCurrentStepCount > 1 ? 's' : ''} sélectionné{selectedInCurrentStepCount > 1 ? 's' : ''}
                  </span>
                )}
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar max-w-2xl mx-auto w-full content-start pb-10">
                {filteredFoodsForPref.length === 0 ? (
                  <div className="text-center py-12 text-zinc-500 font-medium">
                    Aucun aliment correspondant à tes critères actuels.
                  </div>
                ) : isDislikeStep ? (
                  <>
                    <div className="flex flex-wrap gap-2 justify-center mb-8">
                      {foodFamilies.map(fam => {
                        const countSelected = otherFoods.filter(f => f.family === fam && dislikedFoods.includes(f.id)).length;
                        const isExpanded = expandedFamily === fam;

                        return (
                          <button
                            key={fam}
                            onClick={() => setExpandedFamily(isExpanded ? null : fam)}
                            className={`px-4 py-3 rounded-xl font-bold transition-all border-2 text-sm flex items-center gap-2 ${isExpanded ? 'bg-red-500/10 border-red-500 text-red-400 scale-[1.02]' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:border-zinc-700'}`}
                          >
                            {fam}
                            {countSelected > 0 && (
                              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${isExpanded ? 'bg-red-500 text-white' : 'bg-zinc-800 text-zinc-300'}`}>
                                {countSelected}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    
                    {expandedFamily && (
                      <div className="animate-in slide-in-from-top-4 fade-in duration-300">
                        <h3 className="text-sm font-bold text-red-500 uppercase tracking-wider mb-4 px-2 border-b border-zinc-800 pb-2">
                          {expandedFamily}
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {otherFoods.filter(f => f.family === expandedFamily).map(food => renderFoodItem(food))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="space-y-7 animate-in fade-in duration-300">
                    
                    {/* QUICK PACKS SECTION */}
                    {resolvedStepPacks.length > 0 && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between px-1">
                          <h3 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                            <PackageCheck className="w-4 h-4" />
                            Sélection rapide par packs
                          </h3>
                          <span className="text-[11px] text-zinc-500 font-medium">
                            Clique sur un pack puis ajuste en dessous
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {resolvedStepPacks.map(pack => {
                            const selectedCount = pack.foods.filter(f => preferredFoods.includes(f.id)).length;
                            const totalCount = pack.foods.length;
                            const isFull = selectedCount === totalCount && totalCount > 0;
                            const isPartial = selectedCount > 0 && selectedCount < totalCount;

                            return (
                              <button
                                key={pack.id}
                                type="button"
                                onClick={() => handleTogglePack(pack.foods)}
                                className={`p-4 rounded-2xl border-2 text-left transition-all flex flex-col justify-between gap-2.5 ${
                                  isFull
                                    ? 'bg-emerald-500/15 border-emerald-500 shadow-lg shadow-emerald-500/10'
                                    : isPartial
                                      ? 'bg-emerald-500/5 border-emerald-500/40'
                                      : 'bg-zinc-900/70 border-zinc-800 hover:border-zinc-700'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className={`font-black text-sm leading-tight ${isFull ? 'text-emerald-300' : 'text-white'}`}>
                                    {pack.label}
                                  </span>
                                  <span className={`shrink-0 px-2 py-0.5 rounded-lg text-[10px] font-black flex items-center gap-1 ${
                                    isFull
                                      ? 'bg-emerald-500 text-zinc-950'
                                      : isPartial
                                        ? 'bg-emerald-500/20 text-emerald-300'
                                        : 'bg-zinc-800 text-zinc-400'
                                  }`}>
                                    {isFull && <Check className="w-3 h-3 stroke-[3]" />}
                                    {selectedCount}/{totalCount}
                                  </span>
                                </div>
                                <p className="text-xs text-zinc-400 leading-snug line-clamp-2">
                                  {pack.foods.map(f => f.name).join(' • ')}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* INDIVIDUAL FINE-TUNING (ALWAYS VISIBLE SO USER CAN UNCHECK ANY ITEM FROM A PACK) */}
                    {featuredFoods.length > 0 && (
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3 px-1 border-b border-zinc-800 pb-2">
                          <h3 className="text-xs font-black text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            Ajuste tes aliments à l'unité
                          </h3>
                          <span className="text-[11px] text-zinc-500">
                            Décoche librement ce que tu ne souhaites pas garder
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {featuredFoods.map(food => renderFoodItem(food))}
                        </div>
                      </div>
                    )}

                    {/* OTHER FAMILIES (EXPLORE MORE) */}
                    {otherFoods.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3 px-1 border-b border-zinc-800/50 pb-2">
                          Pour compléter / Explorer d'autres aliments
                        </h3>
                        <div className="flex flex-wrap gap-2 justify-center mb-5">
                          {foodFamilies.map(fam => {
                            const countSelected = otherFoods.filter(f => f.family === fam && preferredFoods.includes(f.id)).length;
                            const isExpanded = expandedFamily === fam;

                            return (
                              <button
                                key={fam}
                                onClick={() => setExpandedFamily(isExpanded ? null : fam)}
                                className={`px-4 py-2.5 rounded-xl font-bold transition-all border-2 text-xs sm:text-sm flex items-center gap-2 ${isExpanded ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 scale-[1.02]' : 'bg-zinc-900/50 border-zinc-800 text-zinc-100 hover:border-zinc-700'}`}
                              >
                                {fam}
                                {countSelected > 0 && (
                                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${isExpanded ? 'bg-emerald-500 text-white' : 'bg-zinc-800 text-zinc-300'}`}>
                                    {countSelected}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        
                        {expandedFamily && (
                          <div className="animate-in slide-in-from-top-4 fade-in duration-300">
                            <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-3 px-1 border-b border-zinc-800 pb-2">
                              {expandedFamily}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              {otherFoods.filter(f => f.family === expandedFamily).map(food => renderFoodItem(food))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 15: Finalizing / Loading */}
          {step === totalSteps + 1 && (
            <div className="flex-1 flex flex-col items-center justify-center">
              {isCalculating ? (
                <div className="text-center space-y-8 animate-in zoom-in duration-500">
                  <div className="relative w-32 h-32 mx-auto">
                    <div className="absolute inset-0 border-4 border-zinc-800 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-emerald-500 rounded-full border-t-transparent animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-10 h-10 text-emerald-500 animate-pulse" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-3xl font-black text-white tracking-tight mb-3">Construction de ton plan...</h2>
                    <p className="text-zinc-400 text-lg font-medium">Préparation de tes repas sur-mesure en cours.</p>
                  </div>
                </div>
              ) : (
                <div className="text-center animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-6 max-w-lg mx-auto">
                  <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl mx-auto flex items-center justify-center mb-4 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                  </div>
                  <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                    {unifiedFlow
                      ? `Bravo ${displayFirstName}, ton inscription est finalisée !`
                      : `Merci ${displayFirstName}, ton questionnaire est validé !`}
                  </h2>
                  <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-7 space-y-4 text-center">
                    <p className="text-zinc-300 text-base leading-relaxed font-medium">
                      {unifiedFlow
                        ? 'Ton coach a maintenant toutes tes informations (Bilan de Forme, Natif Training et Natif Food).'
                        : 'Toutes tes réponses, tes préférences alimentaires et tes objectifs ont bien été enregistrés et transmis à ton coach.'}
                    </p>
                    <p className="text-emerald-400 font-bold text-sm sm:text-base">
                      {unifiedFlow
                        ? 'Il n’a plus qu’à choisir ton programme sportif et valider ton plan alimentaire. Dès qu’il valide de son côté, tout se débloquera dans ton espace !'
                        : 'Ton coach va maintenant vérifier et valider ton plan alimentaire Natif Food. Tu recevras une notification dès qu’il sera disponible.'}
                    </p>
                    {unifiedFlow && (finishedUser?.assignedHomeOutdoorProgramId || targetExistingUser?.assignedHomeOutdoorProgramId) && (
                      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-3.5 text-xs text-emerald-300 font-bold">
                        En attendant, ton programme complémentaire Domicile & Extérieur est déjà disponible dans ton espace !
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => onComplete(finishedUser || targetExistingUser || currentUser)} 
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white text-xl font-bold py-5 rounded-2xl transition-all mt-4 shadow-lg shadow-emerald-600/20"
                  >
                    Accéder à mon espace
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* BOTTOM NAVIGATION */}
        {step <= totalSteps && (
          <div className="pt-6 shrink-0 mt-auto">
            <button 
              onClick={handleNext} 
              disabled={!validateStep()}
              className="w-full max-w-2xl mx-auto flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 text-white text-xl font-bold py-5 rounded-2xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {step === 1 && targetExistingUser
                ? "C'est parti !"
                : step === totalSteps 
                  ? (targetExistingUser ? 'Valider mon questionnaire Natif Food' : 'Terminer mon profil') 
                  : 'Étape suivante'} <ArrowRight className="w-6 h-6 ml-2" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
