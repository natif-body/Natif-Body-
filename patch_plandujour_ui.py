import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

# Add isFoodAllowed helper
hook = "const targetKcal = dayType === 'Training' ? 2300 : 2067;"
if "const isFoodAllowed" not in content:
    content = content.replace(hook, """  const isFoodAllowed = (id: string) => !settings.allowedFoodIds || settings.allowedFoodIds.includes(id);
  """ + hook)

# Update macros call
old_macros = "return calculateMealPlanMacros(currentPlan, foods, prepMyMeals, supplements) || { kcal: 0, protein: 0, carbs: 0, fat: 0 };"
new_macros = "return calculateMealPlanMacros(currentPlan, foods, prepMyMeals, supplements, settings.allowedFoodIds) || { kcal: 0, protein: 0, carbs: 0, fat: 0 };"
content = content.replace(old_macros, new_macros)
content = content.replace("[currentPlan, foods, prepMyMeals, supplements]", "[currentPlan, foods, prepMyMeals, supplements, settings.allowedFoodIds]")

# Update Dropdown
old_select = """            {prepMyMeals.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.kcal} kcal)</option>
            ))}"""
new_select = """            {prepMyMeals.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.kcal} kcal)</option>
            ))}
            <option value="sans_pmm">Plan sans Prep My Meal (100% Individuel)</option>"""
content = content.replace(old_select, new_select)

# Hide PMM blocks when selectedPmmId === 'sans_pmm'
old_pmm_midi = """                <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                  <span className="text-sm font-medium text-zinc-300">Prep My Meal (Midi)</span>
                  <span className="text-sm font-bold text-zinc-50">500 g</span>
                </div>"""
new_pmm_midi = """                {selectedPmmId !== 'sans_pmm' && (
                  <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                    <span className="text-sm font-medium text-zinc-300">Prep My Meal (Midi)</span>
                    <span className="text-sm font-bold text-zinc-50">500 g</span>
                  </div>
                )}"""
content = content.replace(old_pmm_midi, new_pmm_midi)

old_pmm_soir = """                  <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                    <span className="text-sm font-medium text-zinc-300">Prep My Meal (Soir)</span>
                    <span className="text-sm font-bold text-zinc-50">500 g</span>
                  </div>"""
new_pmm_soir = """                  {selectedPmmId !== 'sans_pmm' && (
                    <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-lg">
                      <span className="text-sm font-medium text-zinc-300">Prep My Meal (Soir)</span>
                      <span className="text-sm font-bold text-zinc-50">500 g</span>
                    </div>
                  )}"""
content = content.replace(old_pmm_soir, new_pmm_soir)

# Now selectively hide InputRows based on isFoodAllowed
# Since there are many, I'll use regex or string replace for each

replacements = [
    ('f_whey', 'Whey isolate Nutripure', 'wheyG'),
    ('f_avoine', "Flocons d'avoine", 'avoineG'),
    ('f_fruits_rouges', 'Fruits rouges', 'fruitsRougesG'),
    ('f_bjorg', 'Bjorg amande-noisette', 'bjorgMl'),
    ('f_banane', 'Banane', 'bananeG'),
    ('f_pain_seigle', 'Pain complet seigle', 'painSeigleG'),
    ('f_beurre_cacahuetes', 'Beurre de cacahuètes', 'beurreCacahuetesG'),
    ('f_skyr', 'Skyr 0%', 'skyrG'),
    ('f_soupe', 'Soupe légumes', 'soupeMl'),
    ('f_huile_olive', "Huile d'olive", 'huileOliveG')
]

for f_id, label, field in replacements:
    # We look for the exact line
    # <InputRow label="Whey isolate Nutripure" value={currentPlan.wheyG} unit="g" onChange={v => handleChange('wheyG', v)} locked={isLocked('wheyG')} onRequestChange={() => setShowRequestModal(true)} />
    
    # We will just replace it with {isFoodAllowed('f_whey') && <InputRow ... />}
    # Note: soupeMl has step={50}, so we use regex
    pattern = r'(<InputRow label="' + re.escape(label) + r'".*?/>)'
    replacement = r"{isFoodAllowed('" + f_id + r"') && \1}"
    content = re.sub(pattern, replacement, content)

with open('src/pages/PlanDuJour.tsx', 'w') as f:
    f.write(content)

