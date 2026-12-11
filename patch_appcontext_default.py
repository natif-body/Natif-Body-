import re

with open('src/store/AppContext.tsx', 'r') as f:
    content = f.read()

# default init
old_mp2 = "mealPlans: defaultMealPlans,"
new_mp2 = """mealPlans: [
        ...defaultMealPlans,
        { id: 'mp_sans_pmm_t', dayType: 'Training', prepMyMealId: 'sans_pmm', wheyG: 40, avoineG: 60, fruitsRougesG: 150, bjorgMl: 300, bananeG: 150, painSeigleG: 60, beurreCacahuetesG: 30, skyrG: 200, soupeMl: 250, huileOliveG: 20, omega3Dose: 1 },
        { id: 'mp_sans_pmm_r', dayType: 'Repos', prepMyMealId: 'sans_pmm', wheyG: 40, avoineG: 40, fruitsRougesG: 150, bjorgMl: 300, bananeG: 100, painSeigleG: 40, beurreCacahuetesG: 30, skyrG: 200, soupeMl: 250, huileOliveG: 20, omega3Dose: 1 }
      ],"""

if old_mp2 in content:
    content = content.replace(old_mp2, new_mp2)
    with open('src/store/AppContext.tsx', 'w') as f:
        f.write(content)
    print("Patched AppContext default")
else:
    print("Could not find default mealPlans logic")
