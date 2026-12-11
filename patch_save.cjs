const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

const regexCurrentPlan = /const currentPlan = useMemo\(\(\) => \{[\s\S]*?\}, \[dayType, selectedPmmId, mealPlans, currentUser\.id, settings, foods, prepMyMeals\]\);/;

const replacementCurrentPlan = `
  const [currentPlan, setCurrentPlan] = useState<any>(null);

  React.useEffect(() => {
    let plan = mealPlans.find(m => m.clientId === currentUser.id && m.dayType === dayType && m.prepMyMealId === selectedPmmId);
    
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
      
      plan = {
        ...plan,
        id: \`mp_\${currentUser.id}_\${dayType}_\${selectedPmmId}\`,
        clientId: currentUser.id
      };
      updateMealPlan(plan.id, plan);
    }
    setCurrentPlan(plan);
  }, [dayType, selectedPmmId, mealPlans, currentUser.id, settings, foods, prepMyMeals]);

  if (!currentPlan) return <div>Chargement...</div>;
`;

code = code.replace(regexCurrentPlan, replacementCurrentPlan);

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);
