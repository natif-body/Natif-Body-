const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

// I need to import autoBalancePlan if it's not imported
if (!code.includes('autoBalancePlan')) {
  code = code.replace(
    "import { formatNumber } from '../../lib/utils';",
    "import { formatNumber } from '../../lib/utils';\nimport { autoBalancePlan } from '../../lib/calculations';"
  );
}

const replacement = `
<h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">Mes Repas (Aperçu)</h4>
<div className="space-y-3">
  {(() => {
    const { mealPlans, foods, prepMyMeals } = useAppContext();
    let currentPlan = mealPlans.find(m => m.clientId === currentUser.id);
    
    if (!currentPlan) {
      currentPlan = autoBalancePlan(
        { id: 'temp', dayType: 'Training', prepMyMealId: 'sans_pmm', wheyG: 0, avoineG: 0, fruitsRougesG: 0, bjorgMl: 0, bananeG: 0, painSeigleG: 0, beurreCacahuetesG: 0, skyrG: 0, soupeMl: 0, huileOliveG: 0, omega3Dose: 0 },
        settings.baseKcal,
        settings.proteinTarget,
        settings.carbsTarget || 0,
        settings.fatsTarget || 0,
        settings.allowedFoodIds || foods.map(f=>f.id),
        foods,
        prepMyMeals,
        settings
      );
    }
    
    if (currentPlan && currentPlan.isCustom && currentPlan.customMeals) {
      return currentPlan.customMeals.map((meal, idx) => {
        const itemNames = meal.items.slice(0, 3).map(i => {
          const f = foods.find(f => f.id === i.foodId);
          return f ? f.name : '';
        }).filter(Boolean);
        if (meal.pmms.length > 0) itemNames.push('Prep My Meal');
        const summary = itemNames.join(', ') + (meal.items.length > 3 ? '...' : '');

        return (
          <div key={idx} className="flex justify-between items-center p-3 bg-zinc-950 border border-zinc-800 rounded-lg">
            <span className="text-zinc-300 font-medium">{meal.name}</span>
            <span className="text-zinc-500 text-sm truncate max-w-[200px] text-right" title={summary}>{summary || 'Vide'}</span>
          </div>
        );
      });
    }
    return <div className="text-zinc-500 text-sm italic">Aucun repas configuré.</div>;
  })()}
</div>
`;

code = code.replace(/<h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">Mes Repas \(Aperçu\)<\/h4>[\s\S]*?(?=<\/div>\s*<div className="grid grid-cols-2 md:grid-cols-4 gap-4">)/, replacement);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
