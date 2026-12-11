import re

with open('src/store/AppContext.tsx', 'r') as f:
    content = f.read()

# Add logic for mealPlans to ensure sans_pmm exists
old_mp = "mealPlans: parsed.mealPlans?.length ? parsed.mealPlans : defaultMealPlans,"
new_mp = """mealPlans: (function() {
            let loaded = parsed.mealPlans?.length ? parsed.mealPlans : defaultMealPlans;
            if (!loaded.find((m: any) => m.prepMyMealId === 'sans_pmm')) {
              loaded = [
                ...loaded,
                { id: 'mp_sans_pmm_t', dayType: 'Training', prepMyMealId: 'sans_pmm', wheyG: 40, avoineG: 60, fruitsRougesG: 150, bjorgMl: 300, bananeG: 150, painSeigleG: 60, beurreCacahuetesG: 30, skyrG: 200, soupeMl: 250, huileOliveG: 20, omega3Dose: 1 },
                { id: 'mp_sans_pmm_r', dayType: 'Repos', prepMyMealId: 'sans_pmm', wheyG: 40, avoineG: 40, fruitsRougesG: 150, bjorgMl: 300, bananeG: 100, painSeigleG: 40, beurreCacahuetesG: 30, skyrG: 200, soupeMl: 250, huileOliveG: 20, omega3Dose: 1 }
              ];
            }
            return loaded;
          })(),"""

if old_mp in content:
    content = content.replace(old_mp, new_mp)
    with open('src/store/AppContext.tsx', 'w') as f:
        f.write(content)
    print("Patched AppContext parsed")
else:
    print("Could not find parsed mealPlans logic")
