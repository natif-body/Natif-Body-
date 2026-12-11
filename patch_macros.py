import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

# 1. Add helper functions
helpers = """  const isFoodAllowed = (id: string) => !settings.allowedFoodIds || settings.allowedFoodIds.includes(id);

  const formatMacros = (kcal: number, p: number, c: number, f: number) => {
    return `${Math.round(kcal)} kcal • ${Math.round(p)}g P • ${Math.round(c)}g G • ${Math.round(f)}g L`;
  };

  const getFoodMacros = (id: string, qty: number) => {
    if (!isFoodAllowed(id)) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const food = foods.find(f => f.id === id);
    if (!food) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const factor = food.unit === 'portion' ? qty : qty / 100;
    return {
      kcal: food.kcal * factor,
      protein: food.protein * factor,
      carbs: food.carbs * factor,
      fat: food.fat * factor
    };
  };

  const getPmmMacros = (qty: number) => {
    if (selectedPmmId === 'sans_pmm') return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const pmm = prepMyMeals.find(p => p.id === selectedPmmId);
    if (!pmm) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const factor = qty / 1000;
    return {
      kcal: pmm.kcal * factor,
      protein: pmm.protein * factor,
      carbs: pmm.carbs * factor,
      fat: pmm.fat * factor
    };
  };

  const getSectionMacros = (section: 'matin' | 'midi' | 'soir') => {
    if (!currentPlan) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    let kcal = 0, p = 0, c = 0, f = 0;
    
    const add = (macros: {kcal: number, protein: number, carbs: number, fat: number}) => {
      kcal += macros.kcal; p += macros.protein; c += macros.carbs; f += macros.fat;
    };

    if (section === 'matin') {
      add(getFoodMacros('f_whey', currentPlan.wheyG || 0));
      add(getFoodMacros('f_avoine', currentPlan.avoineG || 0));
      add(getFoodMacros('f_fruits_rouges', currentPlan.fruitsRougesG || 0));
      add(getFoodMacros('f_bjorg', currentPlan.bjorgMl || 0));
    } else if (section === 'midi') {
      add(getPmmMacros(500));
      add(getFoodMacros('f_banane', currentPlan.bananeG || 0));
      add(getFoodMacros('f_pain_seigle', currentPlan.painSeigleG || 0));
      add(getFoodMacros('f_beurre_cacahuetes', currentPlan.beurreCacahuetesG || 0));
    } else if (section === 'soir') {
      add(getPmmMacros(500));
      add(getFoodMacros('f_skyr', currentPlan.skyrG || 0));
      add(getFoodMacros('f_soupe', currentPlan.soupeMl || 0));
      add(getFoodMacros('f_huile_olive', currentPlan.huileOliveG || 0));
    }
    
    return formatMacros(kcal, p, c, f);
  };
"""

content = content.replace("  const isFoodAllowed = (id: string) => !settings.allowedFoodIds || settings.allowedFoodIds.includes(id);", helpers)


# 2. Patch Custom Meals
custom_meal_hook = """                  <h4 className="font-semibold text-zinc-50 flex items-center">
                    {meal.name}
                  </h4>"""
                  
new_custom_meal = """                  <h4 className="font-semibold text-zinc-50 flex items-center gap-3">
                    {meal.name}
                    {(() => {
                      let mkcal=0, mp=0, mc=0, mf=0;
                      meal.items.forEach((item: any) => {
                        const fd = foods.find((f: any) => f.id === item.foodId);
                        if(fd) {
                          const factor = fd.unit === 'portion' ? item.quantity : item.quantity/100;
                          mkcal += fd.kcal*factor; mp += fd.protein*factor; mc += fd.carbs*factor; mf += fd.fat*factor;
                        }
                      });
                      meal.pmms.forEach((pmmi: any) => {
                        const pmmd = prepMyMeals.find((p: any) => p.id === pmmi.id);
                        if(pmmd) {
                          const factor = pmmi.quantity/1000;
                          mkcal += pmmd.kcal*factor; mp += pmmd.protein*factor; mc += pmmd.carbs*factor; mf += pmmd.fat*factor;
                        }
                      });
                      return <span className="text-xs font-normal text-zinc-400 bg-zinc-900 px-2 py-1 rounded-md">{formatMacros(mkcal, mp, mc, mf)}</span>;
                    })()}
                  </h4>"""

content = content.replace(custom_meal_hook, new_custom_meal)


# 3. Patch Matin
matin_hook = """              <h4 className="font-semibold text-zinc-50 flex items-center">
                Matin <span className="ml-2 text-xs font-normal text-zinc-400 px-2 py-1 bg-zinc-800 rounded-full">Shaker liquide</span>
              </h4>"""

new_matin = """              <h4 className="font-semibold text-zinc-50 flex flex-wrap items-center gap-2">
                Matin <span className="text-xs font-normal text-zinc-400 px-2 py-1 bg-zinc-800 rounded-full">Shaker liquide</span>
                <span className="text-xs font-normal text-zinc-400 bg-zinc-900 px-2 py-1 rounded-md">{getSectionMacros('matin')}</span>
              </h4>"""
content = content.replace(matin_hook, new_matin)

# 4. Patch Midi
midi_hook = """              <h4 className="font-semibold text-zinc-50">Midi & Pré-entraînement</h4>"""

new_midi = """              <h4 className="font-semibold text-zinc-50 flex flex-wrap items-center gap-2">
                Midi & Pré-entraînement
                <span className="text-xs font-normal text-zinc-400 bg-zinc-900 px-2 py-1 rounded-md">{getSectionMacros('midi')}</span>
              </h4>"""
content = content.replace(midi_hook, new_midi)

# 5. Patch Soir
soir_hook = """              <h4 className="font-semibold text-zinc-50 flex items-center">
                Soir <span className="ml-2 text-xs font-normal text-zinc-400 px-2 py-1 bg-zinc-800 rounded-full">Repas principal</span>
              </h4>"""

new_soir = """              <h4 className="font-semibold text-zinc-50 flex flex-wrap items-center gap-2">
                Soir <span className="text-xs font-normal text-zinc-400 px-2 py-1 bg-zinc-800 rounded-full">Repas principal</span>
                <span className="text-xs font-normal text-zinc-400 bg-zinc-900 px-2 py-1 rounded-md">{getSectionMacros('soir')}</span>
              </h4>"""
content = content.replace(soir_hook, new_soir)

with open('src/pages/PlanDuJour.tsx', 'w') as f:
    f.write(content)

