const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

const regex = /<h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">Mes Repas \(Aperçu\)<\/h4>[\s\S]*?(?=<\/div>\s*<div className="grid grid-cols-2 md:grid-cols-4 gap-4">)/;

const replacement = `
<h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3">Mes Repas (Aperçu)</h4>
<div className="space-y-3">
  {(() => {
    const { mealPlans } = useAppContext();
    const currentPlan = mealPlans[0];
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

code = code.replace(regex, replacement);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
