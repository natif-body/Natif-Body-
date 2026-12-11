import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

legacy_start = content.find('            {/* Matin */}')
legacy_end = content.find('          </div>\n        </div>\n      </div>\n\n      {/* Request Modal */}')

if legacy_start != -1 and legacy_end != -1:
    legacy_code = content[legacy_start:legacy_end]
    new_code = """
            {currentPlan.isCustom && currentPlan.customMeals ? (
              currentPlan.customMeals.map((meal, idx) => (
                <div key={idx} className="space-y-4">
                  <h4 className="font-semibold text-zinc-50 flex items-center">
                    {meal.name}
                  </h4>
                  <div className="space-y-3">
                    {meal.pmms.map((pmm, i) => {
                      const pmmData = prepMyMeals.find(p => p.id === pmm.id);
                      return pmmData ? (
                        <div key={`pmm-${i}`} className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                          <span className="text-sm font-medium text-zinc-300">{pmmData.name}</span>
                          <span className="text-sm font-bold text-zinc-50">{pmm.quantity} g</span>
                        </div>
                      ) : null;
                    })}
                    {meal.items.map((item, i) => {
                      const foodData = foods.find(f => f.id === item.foodId);
                      return foodData ? (
                        <div key={`food-${i}`} className="flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
                          <span className="text-sm font-medium text-zinc-300">{foodData.name}</span>
                          <span className="text-sm font-bold text-zinc-50">{item.quantity} {foodData.unit === 'portion' ? 'portion(s)' : foodData.unit.replace('100', '')}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              ))
            ) : (
              <>
""" + legacy_code + """              </>
            )}
"""
    new_content = content[:legacy_start] + new_code + content[legacy_end:]
    with open('src/pages/PlanDuJour.tsx', 'w') as f:
        f.write(new_content)
    print("Replaced successfully")
else:
    print("Could not find blocks")
