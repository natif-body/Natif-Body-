const fs = require('fs');

let code = fs.readFileSync('src/lib/calculations.ts', 'utf8');

const endOfAutoBalance = `  });

  // FINAL SCALING TO EXACTLY MATCH TARGET KCAL
  let generatedKcal = 0;
  meals.forEach(m => {
    m.items.forEach(item => {
      const food = foods.find(f => f.id === item.foodId);
      if (food) {
        generatedKcal += food.kcal * (food.unit === 'portion' ? item.quantity : item.quantity / 100);
      }
    });
    m.pmms.forEach(pmmItem => {
      const pmm = pmms.find(p => p.id === pmmItem.id);
      if (pmm) {
        generatedKcal += pmm.kcal * (pmmItem.quantity / 1000);
      }
    });
  });

  if (generatedKcal > 0 && targetKcal > 0) {
    const ratio = targetKcal / generatedKcal;
    // We scale quantities
    meals.forEach(m => {
      m.items.forEach(item => {
        item.quantity = Math.round(item.quantity * ratio);
      });
      m.pmms.forEach(pmmItem => {
        pmmItem.quantity = Math.round(pmmItem.quantity * ratio);
      });
    });
  }

  newPlan.customMeals = meals;
  return newPlan;
}
`;

code = code.replace(/  \}\);\n\n  newPlan\.customMeals = meals;\n  return newPlan;\n\}/g, endOfAutoBalance);

fs.writeFileSync('src/lib/calculations.ts', code);
