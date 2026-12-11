const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

// Update signature
code = code.replace(
  /export const PlanDuJour: React\.FC = \(\) => \{/,
  `import { User } from '../types';\nexport const PlanDuJour: React.FC<{ clientOverride?: User }> = ({ clientOverride }) => {`
);

// Add targetUser definition right after useAppContext
code = code.replace(
  /const \{ settings: globalSettings, mealPlans, prepMyMeals, foods, supplements, updateMealPlan, currentUser \} = useAppContext\(\);/,
  `const { settings: globalSettings, mealPlans, prepMyMeals, foods, supplements, updateMealPlan, currentUser } = useAppContext();
  const targetUser = clientOverride || currentUser;`
);

// Replace initial states using currentUser with targetUser
code = code.replace(
  /useState\(currentUser\.settings\?\.allowedPmmIds\?\.length \? \(currentUser\.settings\.allowedPmmIds\[0\]\) : 'sans_pmm'\);/,
  `useState(targetUser.settings?.allowedPmmIds?.length ? (targetUser.settings.allowedPmmIds[0]) : 'sans_pmm');`
);

// Replace settings
code = code.replace(
  /const settings = currentUser\.settings \|\| globalSettings;/,
  `const settings = targetUser.settings || globalSettings;`
);

// Replace currentPlan finding
code = code.replace(
  /const currentPlan = mealPlans\.find\(mp => \(mp\.clientId === currentUser\.id \|\| !mp\.clientId\) && mp\.dayType === dayType && mp\.prepMyMealId === selectedPmmId\)/,
  `const currentPlan = mealPlans.find(mp => (mp.clientId === targetUser.id || !mp.clientId) && mp.dayType === dayType && mp.prepMyMealId === selectedPmmId)`
);

// Inject NutritionSummary just before "Mon Plan Alimentaire"
code = code.replace(
  /<div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">/,
  `{currentPlan && <div className="mb-12"><NutritionSummary user={targetUser} currentPlan={currentPlan} foods={foods} prepMyMeals={prepMyMeals} supplements={supplements} /></div>}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">`
);

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);
console.log("Patched PlanDuJour");
