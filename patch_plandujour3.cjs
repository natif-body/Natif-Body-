const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

const regexCurrentPlan = /const currentPlan = useMemo\(\(\) => \{[\s\S]*?\}, \[dayType, selectedPmmId, mealPlans\]\);/;

const replacementCurrentPlan = `
  const currentPlan = useMemo(() => {
    // Look for user-specific plan first
    let plan = mealPlans.find(m => m.clientId === currentUser.id && m.dayType === dayType && m.prepMyMealId === selectedPmmId);
    
    // If none exists, generate one dynamically
    if (!plan) {
      const basePlan = mealPlans.find(m => m.dayType === dayType && m.prepMyMealId === selectedPmmId) 
                    || mealPlans.find(m => m.dayType === dayType) 
                    || { id: 'temp', dayType, prepMyMealId: selectedPmmId, wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0, painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0, huileOliveG: 0, omega3Dose: 0 };
                    
      plan = autoBalancePlan(
        basePlan as any,
        settings.baseKcal,
        settings.proteinTarget,
        settings.carbsTarget || 0,
        settings.fatsTarget || 0,
        settings.allowedFoodIds || foods.map(f=>f.id),
        foods,
        prepMyMeals,
        settings
      );
      
      // Ensure the generated plan has a unique ID and clientId
      plan = {
        ...plan,
        id: \`mp_\${currentUser.id}_\${dayType}_\${selectedPmmId}\`,
        clientId: currentUser.id
      };
    }
    return plan;
  }, [dayType, selectedPmmId, mealPlans, currentUser.id, settings, foods, prepMyMeals]);
`;

code = code.replace(regexCurrentPlan, replacementCurrentPlan);

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);
