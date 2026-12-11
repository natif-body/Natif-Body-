const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

if (!code.includes('import { autoBalancePlan }')) {
  code = code.replace(
    "import { User, Goal, UserSettings, Food } from '../types';",
    "import { User, Goal, UserSettings, Food } from '../types';\nimport { autoBalancePlan } from '../lib/calculations';"
  );
}

const replacement = `
    addUser(newUser);
    
    // Generate initial meal plans for this user!
    const basePlan = { id: 'temp', dayType: 'Training', prepMyMealId: calculatedSettings.allowedPmmIds?.[0] || 'sans_pmm', wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0, painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0, huileOliveG: 0, omega3Dose: 0 };
    const pT = autoBalancePlan(
      {...basePlan, dayType: 'Training'} as any,
      calculatedSettings.baseKcal,
      calculatedSettings.proteinTarget,
      calculatedSettings.carbsTarget || 0,
      calculatedSettings.fatsTarget || 0,
      calculatedSettings.allowedFoodIds || foods.map(f=>f.id),
      foods,
      prepMyMeals,
      calculatedSettings
    );
    const pR = autoBalancePlan(
      {...basePlan, dayType: 'Repos'} as any,
      calculatedSettings.baseKcal,
      calculatedSettings.proteinTarget,
      calculatedSettings.carbsTarget || 0,
      calculatedSettings.fatsTarget || 0,
      calculatedSettings.allowedFoodIds || foods.map(f=>f.id),
      foods,
      prepMyMeals,
      calculatedSettings
    );
    updateMealPlan(\`mp_\${newUser.id}_Training_sans_pmm\`, { ...pT, clientId: newUser.id });
    updateMealPlan(\`mp_\${newUser.id}_Repos_sans_pmm\`, { ...pR, clientId: newUser.id });
`;

code = code.replace("addUser(newUser);", replacement);

fs.writeFileSync('src/pages/SignupWizard.tsx', code);
