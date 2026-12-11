import re

with open('src/components/DietGenerator.tsx', 'r') as f:
    content = f.read()

# Add AlertTriangle to imports
import_old = "import { Settings2, Plus, UtensilsCrossed, CheckCircle2, Lock, Unlock } from 'lucide-react';"
import_new = "import { Settings2, Plus, UtensilsCrossed, CheckCircle2, Lock, Unlock, AlertTriangle } from 'lucide-react';"
if "AlertTriangle" not in content:
    content = content.replace(import_old, import_new)

# Add logic to check intolerance
intol_logic = """
  const hasIntolerance = (itemName: string, itemId: string) => {
    if (!settings.intolerances || settings.intolerances.length === 0) return false;
    const nameLower = itemName.toLowerCase();
    const idLower = itemId.toLowerCase();
    return settings.intolerances.some(i => {
      const iLower = i.toLowerCase();
      return nameLower.includes(iLower) || idLower === iLower;
    });
  };
"""
if "hasIntolerance" not in content:
    content = content.replace("const [success, setSuccess] = useState(false);", "const [success, setSuccess] = useState(false);\n" + intol_logic)

# Update PMM render block
pmm_old = """                  <div className="text-sm font-medium text-zinc-200">{p.name}</div>
                  <div className="text-xs text-zinc-500">{p.kcal} kcal</div>"""

pmm_new = """                  <div className="flex items-center">
                    <span className="text-sm font-medium text-zinc-200">{p.name}</span>
                    {hasIntolerance(p.name, p.id) && (
                      <span className="ml-2 flex items-center text-xs text-amber-500 font-bold" title="Attention: Intolérance/Aversion du client">
                        <AlertTriangle className="w-3 h-3 mr-1" /> Éviter
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500">{p.kcal} kcal</div>"""
content = content.replace(pmm_old, pmm_new)

# Update Foods render block
food_old = """                  <div className="text-sm font-medium text-zinc-200">{f.name}</div>
                  <div className="text-xs text-zinc-500">{f.protein}g P | {f.carbs}g G | {f.fat}g L</div>"""
food_new = """                  <div className="flex items-center">
                    <span className="text-sm font-medium text-zinc-200">{f.name}</span>
                    {hasIntolerance(f.name, f.id) && (
                      <span className="ml-2 flex items-center text-xs text-amber-500 font-bold" title="Attention: Intolérance/Aversion du client">
                        <AlertTriangle className="w-3 h-3 mr-1" /> Éviter
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500">{f.protein}g P | {f.carbs}g G | {f.fat}g L</div>"""
content = content.replace(food_old, food_new)

with open('src/components/DietGenerator.tsx', 'w') as f:
    f.write(content)
print("Updated DietGenerator with intolerances")
