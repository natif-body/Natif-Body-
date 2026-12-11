const fs = require('fs');

const content = `import React, { useState, useMemo } from 'react';
import { useAppContext } from '../store/AppContext';
import { User, UserSettings, Goal } from '../types';
import { autoBalancePlan } from '../lib/calculations';
import { v4 as uuidv4 } from 'uuid';
import { 
  CheckCircle2, ChevronLeft, 
  Flame, Shield, Dumbbell, 
  Activity, Apple, 
  ArrowRight, Salad, Sparkles, 
  Target, Coffee, Utensils, Info, ShoppingBag
} from 'lucide-react';
import { isFoodExcluded } from '../lib/exclusions';

export const SignupWizard: React.FC<{ onComplete: (user: User) => void, onCancel: () => void }> = ({ onComplete, onCancel }) => {
  const { foods: allFoods, prepMyMeals, supplements, addUser, updateMealPlan } = useAppContext();
  const foods = useMemo(() => allFoods.filter(f => f.foodType !== 'custom'), [allFoods]);
  
  const [step, setStep] = useState(1);
  const totalSteps = 15;

  // --- Form States ---
  
  // 1. Intro
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  
  // 2. Goal / Intensity
  const [dietIntensity, setDietIntensity] = useState<'perte_rapide' | 'perte_durable' | 'maintien' | 'prise_masse' | 'prise_masse_rapide' | null>(null);
  
  // 3. Biometrics
  const [gender, setGender] = useState<'M' | 'F' | null>(null);
  const [age, setAge] = useState<number | ''>('');
  const [heightCm, setHeightCm] = useState<number | ''>('');
  const [weightKg, setWeightKg] = useState<number | ''>('');
  
  // 4. Activity
  const [activityLevel, setActivityLevel] = useState<'sédentaire' | 'légèrement_actif' | 'actif' | 'très_actif'>('légèrement_actif');
  const [trainingDays, setTrainingDays] = useState(3);
  
  // 5. Allergies
  const [dietaryExclusions, setDietaryExclusions] = useState<string[]>([]);
  
  // 6. Rhythm
  const [mealsCount, setMealsCount] = useState<number>(3);
  const [snacksCount, setSnacksCount] = useState<number>(1);
  const [mealStructure, setMealStructure] = useState<'equilibres' | 'gros_repas' | 'petits_repas'>('equilibres');
  
  // 7. Preferences
  const [breakfastPreference, setBreakfastPreference] = useState<'salé' | 'sucré' | 'aucun'>('sucré');
  const [tastePreference, setTastePreference] = useState<'salé' | 'sucré' | 'les_deux'>('les_deux');
  
  // 8. Cooking Habits
  const [cookingDesire, setCookingDesire] = useState<'oui' | 'simple' | 'assemblage' | 'non'>('simple');
  const [mealPrepPreference, setMealPrepPreference] = useState<'instant' | 'plusieurs_portions' | 'plusieurs_jours' | 'non'>('plusieurs_portions');
  const [mealVariety, setMealVariety] = useState<'different' | 'repetitif' | 'tres_repetitif'>('repetitif');
  
  // 9. Equipment
  const [kitchenEquipment, setKitchenEquipment] = useState<string[]>([]);
  
  // 10. Shops
  const [selectedShops, setSelectedShops] = useState<string[]>([]);
  
  // 11-15. Foods
  const [preferredFoods, setPreferredFoods] = useState<string[]>([]);
  const [dislikedFoods, setDislikedFoods] = useState<string[]>([]);
  
  const [isCalculating, setIsCalculating] = useState(false);
  
  // --- Options ---
  const exclusionOptions = [
    { id: 'sans_porc', label: 'Sans porc' },
    { id: 'sans_viande', label: 'Végétarien' },
    { id: 'sans_poisson', label: 'Sans poisson' },
    { id: 'sans_lactose', label: 'Sans lactose' },
    { id: 'sans_gluten', label: 'Sans gluten' },
  ];

  const equipmentOptions = [
    { id: 'four', label: 'Four' },
    { id: 'plaques', label: 'Plaques de cuisson' },
    { id: 'micro_ondes', label: 'Micro-ondes' },
    { id: 'blender', label: 'Blender / Mixeur' },
    { id: 'air_fryer', label: 'Air Fryer' },
    { id: 'vapeur', label: 'Cuiseur vapeur' },
    { id: 'balance', label: 'Balance de cuisine' }
  ];

  const shopOptions = [
    'Leclerc', 'Carrefour', 'Lidl', 'Intermarché', 'Auchan', 
    'Super U', 'Grand Frais', 'Biocoop', 'Aldi', 'Marché local', 'Général'
  ];

  const validateStep = () => {
    switch (step) {
      case 1: return firstName.trim() !== '' && lastName.trim() !== '';
      case 2: return dietIntensity !== null;
      case 3: return gender !== null && age !== '' && heightCm !== '' && weightKg !== '';
      case 4: return true;
      case 5: return true;
      case 6: return mealsCount > 0;
      case 7: return true;
      case 8: return true;
      case 9: return true;
      case 10: return selectedShops.length > 0;
      default: return true;
    }
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step === 15) {
      calculateProfile();
    } else {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    else onCancel();
  };

  const calculateProfile = () => {
    setIsCalculating(true);
    setStep(16); 
    
    setTimeout(() => {
      let bmr = (10 * Number(weightKg)) + (6.25 * Number(heightCm)) - (5 * Number(age));
      bmr += gender === 'M' ? 5 : -161;
      
      let activityMultipliers = {
        'sédentaire': 1.2,
        'légèrement_actif': 1.375,
        'actif': 1.55,
        'très_actif': 1.725
      };
      
      let tdee = bmr * (activityMultipliers[activityLevel] || 1.375); 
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
      
      let finalAllowedFoods = foods
        .filter(f => !isFoodExcluded(f, dietaryExclusions).excluded)
        .filter(f => !dislikedFoods.includes(f.id))
        .map(f => f.id);
      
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
        dessertPreference: 'parfois', 
        mealStructure,
        favoriteFoods: preferredFoods, 
        dislikedFoods,
        dietaryExclusions,
        cookingDesire,
        mealPrepPreference,
        mealVariety,
        kitchenEquipment,
        baseKcal: targetKcal, 
        proteinTarget, 
        carbsTarget: Math.max(0, carbsTarget), 
        fatsTarget,
        trainingDaysPerWeek: trainingDays,
        activityLevel,
        shops: selectedShops,
        dietIntensity: dietIntensity || 'maintien',
        allowedFoodIds: finalAllowedFoods,
        allowedPmmIds: [],
        allowedSupplementIds: supplements.map(s => s.id)
      };
      
      const pin = Math.floor(1000 + Math.random() * 9000).toString();
      const newUser: User = {
        id: uuidv4(),
        name: \`\${firstName} \${lastName}\`,
        email: \`\${firstName.toLowerCase()}.\${lastName.toLowerCase()}@example.com\`,
        role: 'client',
        pin: pin,
        settings: finalSettings,
        objective: mappedGoal,
        status: 'pending' 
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
      
      updateMealPlan(\`mp_\${newUser.id}_Training_sans_pmm\`, { ...pT, clientId: newUser.id });
      updateMealPlan(\`mp_\${newUser.id}_Repos_sans_pmm\`, { ...pR, clientId: newUser.id });
      
      setIsCalculating(false);
    }, 2500); 
  };

  const getProgress = () => ((Math.min(step, totalSteps) - 1) / (totalSteps - 1)) * 100;

  // Food Filter logic
  const macroCategories = [
    { stepIndex: 11, title: 'Sources de Protéines', macro: 'Protéines', icon: <Activity className="w-6 h-6 text-red-400" /> },
    { stepIndex: 12, title: 'Sources de Glucides', macro: 'Glucides', icon: <Apple className="w-6 h-6 text-amber-400" /> },
    { stepIndex: 13, title: 'Sources de Lipides', macro: 'Lipides', icon: <Salad className="w-6 h-6 text-yellow-400" /> },
    { stepIndex: 14, title: 'Fruits & Légumes', familyMatch: ['Légumes', 'Fruits'], icon: <Apple className="w-6 h-6 text-emerald-400" /> },
    { stepIndex: 15, title: 'Aliments à bannir', macro: 'All', desc: "Cochez ce que vous n'aimez pas ou ne voulez jamais manger.", icon: <Flame className="w-6 h-6 text-orange-400" /> }
  ];

  const currentMacroCat = macroCategories.find(c => c.stepIndex === step);
  const filteredFoodsForPref = useMemo(() => {
    if (!currentMacroCat) return [];
    return foods.filter(f => {
      // Exclusions
      if (isFoodExcluded(f, dietaryExclusions).excluded) return false;
      
      // Step 15 -> ALL
      if (currentMacroCat.macro === 'All') return true;
      
      // Family Match
      if (currentMacroCat.familyMatch) {
         return currentMacroCat.familyMatch.some(fam => f.family?.includes(fam));
      }
      
      // Macro Match
      const dom = f.dominantMacro || '';
      const fam = f.family || '';
      
      if (currentMacroCat.macro === 'Protéines') {
         return dom.includes('Protéines') || ['Viandes', 'Poissons', 'Œufs', 'Laitiers', 'Protéines', 'Volailles', 'Charcuteries', 'Fruits de mer'].some(k => fam.includes(k));
      }
      if (currentMacroCat.macro === 'Glucides') {
         return dom.includes('Glucides') || ['Féculents', 'Céréales', 'Légumineuses', 'Riz', 'Pâtes', 'Pommes de terre', 'Pain', 'Wraps'].some(k => fam.includes(k));
      }
      if (currentMacroCat.macro === 'Lipides') {
         return dom.includes('Lipides') || ['Matières grasses', 'Oléagineux', 'Sauces', 'Graines'].some(k => fam.includes(k));
      }
      return dom === currentMacroCat.macro;
    });
  }, [foods, dietaryExclusions, currentMacroCat]);

  // Sort and group by "Bases recommandées" vs "Pour compléter"
  const baseKeywords = [
    'poulet', 'dinde', 'oeuf', 'œuf', 'boeuf 5%', 'cabillaud', 'saumon', 'whey', 'tofu', 'skyr', 'fromage blanc',
    'riz', 'pâte', 'pate', 'avoine', 'pomme de terre', 'patate douce', 'quinoa', 'lentille', 'pain', 'wrap',
    'huile d\\'olive', 'amande', 'noix', 'beurre de cacahuète', 'avocat', 'chocolat noir', 'beurre',
    'brocoli', 'haricot vert', 'courgette', 'épinard', 'carotte', 'tomate', 'banane', 'pomme', 'fruit rouge', 'fraise', 'framboise', 'myrtille'
  ];

  const baseFoods = useMemo(() => {
    return filteredFoodsForPref.filter(f => baseKeywords.some(k => f.name.toLowerCase().includes(k)));
  }, [filteredFoodsForPref]);

  const otherFoods = useMemo(() => {
    return filteredFoodsForPref.filter(f => !baseKeywords.some(k => f.name.toLowerCase().includes(k)));
  }, [filteredFoodsForPref]);

  const renderFoodItem = (food: Food) => {
    const isDislikeStep = currentMacroCat?.macro === 'All';
    const isSelected = isDislikeStep ? dislikedFoods.includes(food.id) : preferredFoods.includes(food.id);
    
    return (
      <label 
        key={food.id} 
        className={\`flex items-center justify-between p-4 rounded-2xl border-2 transition-colors cursor-pointer \${isSelected ? (isDislikeStep ? 'bg-red-500/10 border-red-500/50' : 'bg-emerald-500/10 border-emerald-500/50') : 'bg-zinc-900/50 border-zinc-800/80 hover:border-zinc-700'}\`}
      >
        <div className="flex items-center w-full">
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
            className={\`w-6 h-6 rounded-md mr-4 shrink-0 focus:ring-offset-0 \${isDislikeStep ? 'text-red-500 border-red-500/50 bg-red-950/20' : 'text-emerald-500 border-emerald-500/50 bg-emerald-950/20'}\`}
          />
          <div className="flex-1 min-w-0">
            <span className={\`font-bold block truncate text-lg \${isSelected ? (isDislikeStep ? 'text-red-400' : 'text-emerald-400') : 'text-zinc-200'}\`}>{food.name}</span>
            <span className="text-[11px] text-zinc-500 uppercase font-bold tracking-wider block truncate">{food.family}</span>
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
            {/* Progression indicator without explicitly stating "Step X of Y" */}
            <span className="text-zinc-500 font-bold text-xs tracking-widest uppercase">Progression</span>
            <div className="w-6" /> 
          </div>
          <div className="h-1.5 bg-zinc-900 rounded-full overflow-hidden w-full">
            <div className="h-full bg-emerald-500 transition-all duration-500 ease-out" style={{ width: \`\${getProgress()}%\` }} />
          </div>
        </div>
      )}

      {/* CONTENT */}
      <div className="flex-1 w-full max-w-2xl mx-auto px-6 py-8 flex flex-col min-h-[600px]">
        <div key={step} className="flex-1 flex flex-col animate-in fade-in slide-in-from-bottom-8 duration-500">
          
          {/* STEP 1: Intro */}
          {step === 1 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-4">
                <div className="w-24 h-24 bg-emerald-500/10 rounded-3xl mx-auto flex items-center justify-center mb-8 border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
                  <Sparkles className="w-12 h-12 text-emerald-500" />
                </div>
                <h1 className="text-4xl font-black text-white tracking-tight">Bienvenue.</h1>
                <p className="text-zinc-400 text-lg font-medium">Comment devons-nous vous appeler ?</p>
              </div>
              <div className="space-y-4 pt-4 max-w-md mx-auto w-full">
                <input 
                  type="text" value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Prénom"
                  className="w-full bg-zinc-900/50 border-2 border-zinc-800 text-white text-xl font-bold rounded-2xl px-6 py-5 focus:outline-none focus:border-emerald-500 transition-all text-center"
                />
                <input 
                  type="text" value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Nom"
                  className="w-full bg-zinc-900/50 border-2 border-zinc-800 text-white text-xl font-bold rounded-2xl px-6 py-5 focus:outline-none focus:border-emerald-500 transition-all text-center"
                />
              </div>
            </div>
          )}

          {/* STEP 2: Goal Intensity */}
          {step === 2 && (
            <div className="flex-1 flex flex-col justify-center space-y-8 py-8">
              <div className="text-center space-y-2 mb-4 shrink-0">
                <h2 className="text-3xl font-black text-white tracking-tight">Votre Objectif</h2>
                <p className="text-zinc-400 font-medium">Choisissez la stratégie qui vous correspond le mieux.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 max-w-lg mx-auto w-full overflow-y-auto pr-2 custom-scrollbar">
                {/* PERTE DE POIDS */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-orange-500 uppercase tracking-wider pl-2 flex items-center"><Flame className="w-4 h-4 mr-1"/> Perte de poids</h3>
                  <button onClick={() => setDietIntensity('perte_rapide')} className={\`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left \${dietIntensity === 'perte_rapide' ? 'bg-orange-500/10 border-orange-500 text-orange-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:border-zinc-700'}\`}>
                    <div className="text-lg">Sèche stricte / Perte rapide</div>
                    <div className="text-sm font-medium opacity-70">Déficit calorique important pour un résultat à court terme. Adapté pour une perte rapide (ex: avant une compétition/vacances) mais restrictif.</div>
                  </button>
                  <button onClick={() => setDietIntensity('perte_durable')} className={\`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left \${dietIntensity === 'perte_durable' ? 'bg-orange-500/10 border-orange-500 text-orange-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:border-zinc-700'}\`}>
                    <div className="text-lg">Perte de poids durable</div>
                    <div className="text-sm font-medium opacity-70">Rythme sain et progressif, sans frustration excessive. Idéal pour s'affiner sur le long terme tout en gardant de l'énergie.</div>
                  </button>
                </div>

                {/* MAINTIEN */}
                <div className="space-y-3 mt-4">
                  <h3 className="text-xs font-bold text-blue-500 uppercase tracking-wider pl-2 flex items-center"><Shield className="w-4 h-4 mr-1"/> Maintien</h3>
                  <button onClick={() => setDietIntensity('maintien')} className={\`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left \${dietIntensity === 'maintien' ? 'bg-blue-500/10 border-blue-500 text-blue-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:border-zinc-700'}\`}>
                    <div className="text-lg">Maintien & Recomposition</div>
                    <div className="text-sm font-medium opacity-70">Garder votre poids actuel, stabiliser votre métabolisme ou vous affiner doucement en fonction de l'entraînement.</div>
                  </button>
                </div>

                {/* PRISE DE MASSE */}
                <div className="space-y-3 mt-4">
                  <h3 className="text-xs font-bold text-emerald-500 uppercase tracking-wider pl-2 flex items-center"><Dumbbell className="w-4 h-4 mr-1"/> Prise de masse</h3>
                  <button onClick={() => setDietIntensity('prise_masse')} className={\`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left \${dietIntensity === 'prise_masse' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:border-zinc-700'}\`}>
                    <div className="text-lg">Prise de masse contrôlée</div>
                    <div className="text-sm font-medium opacity-70">Surplus léger pour construire du muscle tout en limitant la prise de gras.</div>
                  </button>
                  <button onClick={() => setDietIntensity('prise_masse_rapide')} className={\`w-full p-4 rounded-3xl font-bold transition-all border-2 flex flex-col gap-1 text-left \${dietIntensity === 'prise_masse_rapide' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-300 hover:border-zinc-700'}\`}>
                    <div className="text-lg">Prise de masse agressive</div>
                    <div className="text-sm font-medium opacity-70">Surplus calorique important pour maximiser le poids et la force rapidement.</div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Biometrics */}
          {step === 3 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Morphologie</h2>
                <p className="text-zinc-400 font-medium">Nécessaire pour calculer votre métabolisme.</p>
              </div>
              <div className="space-y-6 max-w-md mx-auto w-full">
                <div className="flex gap-4">
                  <button onClick={() => setGender('M')} className={\`flex-1 py-4 rounded-2xl font-bold transition-all border-2 \${gender === 'M' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white'}\`}>Homme</button>
                  <button onClick={() => setGender('F')} className={\`flex-1 py-4 rounded-2xl font-bold transition-all border-2 \${gender === 'F' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:text-white'}\`}>Femme</button>
                </div>
                <div className="relative">
                  <label className="absolute -top-3 left-4 bg-zinc-950 px-2 text-xs font-bold text-emerald-500 uppercase tracking-wider">Âge</label>
                  <input type="number" value={age} onChange={e => setAge(e.target.value ? Number(e.target.value) : '')} placeholder="ex: 28" className="w-full bg-zinc-900/50 border-2 border-zinc-800 rounded-2xl px-6 py-5 text-xl font-bold text-white focus:outline-none focus:border-emerald-500" />
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <label className="absolute -top-3 left-4 bg-zinc-950 px-2 text-xs font-bold text-emerald-500 uppercase tracking-wider">Poids</label>
                    <input type="number" value={weightKg} onChange={e => setWeightKg(e.target.value ? Number(e.target.value) : '')} placeholder="ex: 75" className="w-full bg-zinc-900/50 border-2 border-zinc-800 rounded-2xl px-6 py-5 text-xl font-bold text-white focus:outline-none focus:border-emerald-500" />
                    <span className="absolute right-6 top-6 text-zinc-500 font-bold">kg</span>
                  </div>
                  <div className="flex-1 relative">
                    <label className="absolute -top-3 left-4 bg-zinc-950 px-2 text-xs font-bold text-emerald-500 uppercase tracking-wider">Taille</label>
                    <input type="number" value={heightCm} onChange={e => setHeightCm(e.target.value ? Number(e.target.value) : '')} placeholder="ex: 180" className="w-full bg-zinc-900/50 border-2 border-zinc-800 rounded-2xl px-6 py-5 text-xl font-bold text-white focus:outline-none focus:border-emerald-500" />
                    <span className="absolute right-6 top-6 text-zinc-500 font-bold">cm</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Activity */}
          {step === 4 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Mode de vie</h2>
                <p className="text-zinc-400 font-medium">Quelle est votre dépense physique ?</p>
              </div>
              <div className="space-y-8 max-w-md mx-auto w-full">
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Activité au quotidien (Travail/Déplacements)</label>
                  <select value={activityLevel} onChange={e => setActivityLevel(e.target.value as any)} className="w-full bg-zinc-900/50 border-2 border-zinc-800 rounded-2xl px-4 py-5 text-white font-medium focus:outline-none focus:border-emerald-500 appearance-none">
                    <option value="sédentaire">Sédentaire (Bureau, très peu de marche)</option>
                    <option value="légèrement_actif">Légèrement actif (Marche régulière)</option>
                    <option value="actif">Actif (Travail physique, 10k+ pas)</option>
                    <option value="très_actif">Très actif (Travail très physique)</option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Jours de sport par semaine</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[0,1,2,3,4,5,6,7].map(n => (
                      <button key={n} onClick={() => setTrainingDays(n)} className={\`py-4 rounded-xl font-bold transition-all border-2 \${trainingDays === n ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400'}\`}>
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
                <p className="text-zinc-400 font-medium">Sélectionnez vos contraintes majeures.</p>
              </div>
              <div className="flex flex-wrap gap-4 justify-center max-w-lg mx-auto w-full">
                {exclusionOptions.map(ex => {
                  const isSelected = dietaryExclusions.includes(ex.id);
                  return (
                    <button key={ex.id} onClick={() => {
                        if (isSelected) setDietaryExclusions(dietaryExclusions.filter(id => id !== ex.id));
                        else setDietaryExclusions([...dietaryExclusions, ex.id]);
                      }}
                      className={\`px-6 py-4 rounded-2xl text-lg font-bold transition-all border-2 \${isSelected ? 'border-red-500 bg-red-500/10 text-red-400 scale-[1.02]' : 'border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700'}\`}
                    >
                      {ex.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 6: Rhythm */}
          {step === 6 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Rythme des repas</h2>
                <p className="text-zinc-400 font-medium">Comment répartissez-vous vos journées ?</p>
              </div>
              <div className="space-y-8 max-w-md mx-auto w-full">
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Repas principaux</label>
                  <div className="grid grid-cols-4 gap-3">
                    {[2, 3, 4, 5].map(num => (
                      <button key={num} onClick={() => setMealsCount(num)} className={\`py-4 rounded-2xl font-bold text-lg transition-all border-2 \${mealsCount === num ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-700'}\`}>{num}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Collations</label>
                  <div className="grid grid-cols-4 gap-3">
                    {[0, 1, 2, 3].map(num => (
                      <button key={num} onClick={() => setSnacksCount(num)} className={\`py-4 rounded-2xl font-bold text-lg transition-all border-2 \${snacksCount === num ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400 hover:border-zinc-700'}\`}>{num}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Structure calorique</label>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => setMealStructure('equilibres')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${mealStructure === 'equilibres' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold mb-1">Équilibrée (Classique)</div><div className="text-xs opacity-70">Calories réparties uniformément.</div>
                    </button>
                    <button onClick={() => setMealStructure('gros_repas')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${mealStructure === 'gros_repas' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold mb-1">Gros repas</div><div className="text-xs opacity-70">Repas denses, collations légères.</div>
                    </button>
                    <button onClick={() => setMealStructure('petits_repas')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${mealStructure === 'petits_repas' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold mb-1">Petits repas & Grosses collations</div><div className="text-xs opacity-70">Privilégie le grignotage structuré.</div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Preferences (Breakfast, taste) */}
          {step === 7 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Préférences générales</h2>
                <p className="text-zinc-400 font-medium">Vos goûts pour mieux cibler le plan.</p>
              </div>
              <div className="space-y-8 max-w-md mx-auto w-full">
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2"><Coffee className="w-4 h-4"/> Petit-déjeuner</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['sucré', 'salé', 'aucun'].map(v => (
                      <button key={v} onClick={() => setBreakfastPreference(v as any)} className={\`py-4 rounded-2xl font-bold text-sm capitalize transition-all border-2 \${breakfastPreference === v ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400'}\`}>{v}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2"><Utensils className="w-4 h-4"/> Plats principaux</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['sucré', 'salé', 'les_deux'].map(v => (
                      <button key={v} onClick={() => setTastePreference(v as any)} className={\`py-4 rounded-2xl font-bold text-sm capitalize transition-all border-2 \${tastePreference === v ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-400'}\`}>{v.replace('_', ' ')}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: Cooking */}
          {step === 8 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Cuisine & Logistique</h2>
                <p className="text-zinc-400 font-medium">Combien de temps voulez-vous passer en cuisine ?</p>
              </div>
              <div className="space-y-8 max-w-md mx-auto w-full">
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Aimez-vous cuisiner ?</label>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => setCookingDesire('oui')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${cookingDesire === 'oui' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold">Oui, j'adore ça</div>
                    </button>
                    <button onClick={() => setCookingDesire('simple')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${cookingDesire === 'simple' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold">Oui, mais des choses simples</div>
                    </button>
                    <button onClick={() => setCookingDesire('assemblage')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${cookingDesire === 'assemblage' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold">Assemblage rapide (sans vrai cuisson)</div>
                    </button>
                    <button onClick={() => setCookingDesire('non')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${cookingDesire === 'non' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold">Non (Repas tout prêts)</div>
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-zinc-400 font-bold text-sm uppercase tracking-wider">Meal Prep</label>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => setMealPrepPreference('instant')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${mealPrepPreference === 'instant' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold">Je cuisine pour le repas même</div>
                    </button>
                    <button onClick={() => setMealPrepPreference('plusieurs_portions')} className={\`p-4 text-left rounded-2xl transition-all border-2 \${mealPrepPreference === 'plusieurs_portions' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800'}\`}>
                      <div className="font-bold">Je prépare pour 2-3 repas en avance</div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: Equipment */}
          {step === 9 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Équipement</h2>
                <p className="text-zinc-400 font-medium">De quoi disposez-vous dans votre cuisine ?</p>
              </div>
              <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto w-full">
                {equipmentOptions.map(eq => {
                  const isSelected = kitchenEquipment.includes(eq.id);
                  return (
                    <button key={eq.id} onClick={() => {
                        if (isSelected) setKitchenEquipment(kitchenEquipment.filter(id => id !== eq.id));
                        else setKitchenEquipment([...kitchenEquipment, eq.id]);
                      }}
                      className={\`p-4 rounded-2xl text-left font-bold transition-all border-2 flex items-center justify-between \${isSelected ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-300'}\`}
                    >
                      {eq.label}
                      {isSelected && <CheckCircle2 className="w-5 h-5" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEP 10: Shops */}
          {step === 10 && (
            <div className="flex-1 flex flex-col justify-center space-y-8">
              <div className="text-center space-y-2 mb-4">
                <h2 className="text-3xl font-black text-white tracking-tight">Habitudes d'achat</h2>
                <p className="text-zinc-400 font-medium">Dans quelle enseigne faites-vous vos courses ?</p>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 max-w-2xl mx-auto w-full">
                {shopOptions.map(shop => {
                  const isSelected = selectedShops.includes(shop);
                  return (
                    <button key={shop} onClick={() => {
                        if (isSelected) setSelectedShops(selectedShops.filter(s => s !== shop));
                        else setSelectedShops([...selectedShops, shop]);
                      }}
                      className={\`p-4 rounded-2xl text-left font-bold transition-all border-2 flex items-center justify-between \${isSelected ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-zinc-900/50 border-zinc-800 text-zinc-300'}\`}
                    >
                      {shop}
                      {isSelected && <CheckCircle2 className="w-5 h-5" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* STEPS 11-15: Food Filtering */}
          {step >= 11 && step <= 15 && currentMacroCat && (
            <div className="flex-1 flex flex-col h-full overflow-hidden">
              <div className="text-center space-y-2 mb-6 shrink-0">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-zinc-900 rounded-2xl flex items-center justify-center border border-zinc-800 shadow-lg">
                    {currentMacroCat.icon}
                  </div>
                </div>
                <h2 className="text-3xl font-black text-white tracking-tight">{currentMacroCat.title}</h2>
                <p className="text-zinc-400 font-medium text-sm">
                  {currentMacroCat.desc || "Sélectionnez vos favoris. Les aliments non cochés pourront quand même être proposés."}
                </p>
              </div>
              
              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar max-w-2xl mx-auto w-full content-start pb-12">
                {filteredFoodsForPref.length === 0 ? (
                  <div className="text-center py-12 text-zinc-500 font-medium">
                    Aucun aliment correspondant à vos critères actuels.
                  </div>
                ) : (
                  <>
                    {/* BASES RECOMMANDÉES */}
                    {baseFoods.length > 0 && (
                      <div className="mb-8">
                        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4 px-2">Bases recommandées</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {baseFoods.map(food => renderFoodItem(food))}
                        </div>
                      </div>
                    )}
                    
                    {/* POUR COMPLÉTER / AUTRES */}
                    {otherFoods.length > 0 && (
                      <div>
                        <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-4 px-2">Pour compléter / Autres</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {otherFoods.map(food => renderFoodItem(food))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* STEP 16: Finalizing / Loading */}
          {step === 16 && (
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
                    <h2 className="text-3xl font-black text-white tracking-tight mb-3">Construction du plan...</h2>
                    <p className="text-zinc-400 text-lg font-medium">Génération en cours.</p>
                  </div>
                </div>
              ) : (
                <div className="text-center animate-in fade-in slide-in-from-bottom-8 duration-700 space-y-8 max-w-lg mx-auto">
                  <div className="w-24 h-24 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl mx-auto flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(16,185,129,0.2)]">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500" />
                  </div>
                  <h2 className="text-4xl font-black text-white tracking-tight">C'est terminé !</h2>
                  <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 space-y-4 text-center">
                    <p className="text-zinc-300 text-lg leading-relaxed font-medium">
                      Ton coach va maintenant finaliser ton plan alimentaire à partir de tes besoins, de ton objectif et de tes préférences.
                    </p>
                    <p className="text-emerald-400 font-bold text-lg">
                      Tu seras informé dès qu'il sera prêt.
                    </p>
                  </div>
                  <button onClick={() => onCancel()} className="w-full bg-zinc-800 hover:bg-zinc-700 text-white text-xl font-bold py-6 rounded-2xl transition-all mt-8">
                    Retour à l'accueil
                  </button>
                </div>
              )}
            </div>
          )}

        </div>

        {/* BOTTOM NAVIGATION (Visible for Steps 1 to 15) */}
        {step <= totalSteps && (
          <div className="pt-6 shrink-0 mt-auto">
            <button 
              onClick={handleNext} 
              disabled={!validateStep()}
              className="w-full max-w-2xl mx-auto flex items-center justify-center bg-emerald-600 hover:bg-emerald-500 text-white text-xl font-bold py-5 rounded-2xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {step === totalSteps ? 'Terminer mon profil' : 'Étape suivante'} <ArrowRight className="w-6 h-6 ml-2" />
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
`
fs.writeFileSync('src/pages/SignupWizard.tsx', content);
console.log('Rewrote SignupWizard.tsx');
