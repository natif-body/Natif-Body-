import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

# Add handleKcalChange
handle_fn = """  const handleKcalChange = (kcal: number) => {
    const weight = settings.weightKg || 80;
    let p = Math.round(weight * 2.2);
    let f = Math.round(weight * 1);
    let c = Math.round((kcal - (p * 4) - (f * 9)) / 4);

    if (c < 0) {
      p = Math.round((kcal * 0.3) / 4);
      f = Math.round((kcal * 0.3) / 9);
      c = Math.round((kcal * 0.4) / 4);
    }

    updateSettings({ 
      baseKcal: kcal, 
      proteinTarget: p, 
      fatsTarget: f, 
      carbsTarget: c 
    });
  };"""

if "const handleKcalChange" not in content:
    hook = "const showToast = () => {"
    content = content.replace(hook, handle_fn + "\n\n  " + hook)

# Replace onChange
old_input = """                          <input 
                            type="number" 
                            value={settings.baseKcal || ''}
                            onChange={(e) => updateSettings({ baseKcal: Number(e.target.value) })}"""

new_input = """                          <input 
                            type="number" 
                            value={settings.baseKcal || ''}
                            onChange={(e) => handleKcalChange(Number(e.target.value))}"""

content = content.replace(old_input, new_input)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
