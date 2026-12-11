import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

# Make sure autoBalancePlan is imported
if "autoBalancePlan" not in content:
    content = content.replace("} from '../../lib/measurements';", "} from '../../lib/measurements';\nimport { calculateMealPlanMacros, autoBalancePlan } from '../../lib/calculations';")

# Add sync function inside ClientProfile component
sync_fn = """  const syncAllPlans = () => {
    mealPlans.forEach(plan => {
      const optimized = autoBalancePlan(
        plan,
        settings.baseKcal,
        settings.proteinTarget,
        settings.carbsTarget || 0,
        settings.fatsTarget || 0,
        settings.allowedFoodIds || foods.map(f=>f.id),
        foods,
        prepMyMeals,
        settings
      );
      updateMealPlan(plan.id, optimized);
    });
    showToast();
  };"""

hook = "const showToast = () => {"
if "const syncAllPlans" not in content:
    content = content.replace(hook, sync_fn + "\n\n  " + hook)

# Add a big button at the bottom of the "Résumé" tab (which is where Settings are).
# Let's find the end of the Resume tab.
resume_end = """                    </div>
                  </div>
                </div>
              </div>
            )}"""

new_resume_end = """                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-zinc-800">
                    <button 
                      onClick={syncAllPlans}
                      className="w-full flex items-center justify-center py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-colors shadow-lg"
                    >
                      <Zap className="w-5 h-5 mr-2" />
                      Enregistrer les paramètres & Mettre à jour les plans
                    </button>
                    <p className="text-center text-xs text-zinc-500 mt-3">
                      En cliquant ici, tous les plans alimentaires du client seront recalculés pour respecter exactement les calories ({settings.baseKcal} kcal) et les protéines ({settings.proteinTarget}g).
                    </p>
                  </div>
                  
                </div>
              </div>
            )}"""

if "Enregistrer les paramètres & Mettre à jour les plans" not in content:
    content = content.replace(resume_end, new_resume_end)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
