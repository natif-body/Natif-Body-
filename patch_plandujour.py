import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

# 1. Add import
if "import { getVisualMeasure }" not in content:
    content = content.replace("import { Lock, FileDown, Activity, AlertCircle, Info } from 'lucide-react';", "import { Lock, FileDown, Activity, AlertCircle, Info } from 'lucide-react';\nimport { getVisualMeasure } from '../lib/measurements';")

# 2. Update InputRow
input_row_old = """const InputRow = ({ label, value, unit, step = 1, onChange, locked, onRequestChange }: { label: string, value: number, unit: string, step?: number, onChange: (v: number) => void, locked?: boolean, onRequestChange?: () => void }) => (
  <div className={`flex items-center justify-between p-3 rounded-lg border ${locked ? 'bg-zinc-950/50 border-zinc-800' : 'bg-zinc-900 border-zinc-800 focus-within:ring-1 focus-within:ring-zinc-100'}`}>
    <div className="flex items-center">
      {locked && (
        <button onClick={onRequestChange} className="mr-2 text-zinc-500 hover:text-emerald-500 transition-colors" title="Demander une modification au coach">
          <Lock className="w-4 h-4" />
        </button>
      )}
      <span className={`text-sm font-medium truncate pr-2 ${locked ? 'text-zinc-500' : 'text-zinc-300'}`}>{label}</span>
    </div>
    <div className="flex items-center">
      <input 
        type="number"
        value={value || ''}
        min={0}
        step={step}
        disabled={locked}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`w-16 text-right text-sm font-bold bg-transparent border-none focus:ring-0 p-0 ${locked ? 'text-zinc-500 cursor-not-allowed' : 'text-zinc-50'}`}
      />
      <span className={`ml-1 text-sm font-medium w-6 ${locked ? 'text-zinc-600' : 'text-zinc-400'}`}>{unit}</span>
    </div>
  </div>
);"""

input_row_new = """const InputRow = ({ label, value, unit, step = 1, onChange, locked, onRequestChange }: { label: string, value: number, unit: string, step?: number, onChange: (v: number) => void, locked?: boolean, onRequestChange?: () => void }) => {
  const visualMeasure = getVisualMeasure(label, value, unit);
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border ${locked ? 'bg-zinc-950/50 border-zinc-800' : 'bg-zinc-900 border-zinc-800 focus-within:ring-1 focus-within:ring-zinc-100'}`}>
      <div className="flex flex-col">
        <div className="flex items-center">
          {locked && (
            <button onClick={onRequestChange} className="mr-2 text-zinc-500 hover:text-emerald-500 transition-colors" title="Demander une modification au coach">
              <Lock className="w-4 h-4" />
            </button>
          )}
          <span className={`text-sm font-medium truncate pr-2 ${locked ? 'text-zinc-500' : 'text-zinc-300'}`}>{label}</span>
        </div>
        {visualMeasure && (
          <span className={`text-xs italic mt-0.5 ${locked ? 'text-zinc-600' : 'text-zinc-500'}`}>{visualMeasure}</span>
        )}
      </div>
      <div className="flex items-center">
        <input 
          type="number"
          value={value || ''}
          min={0}
          step={step}
          disabled={locked}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`w-16 text-right text-sm font-bold bg-transparent border-none focus:ring-0 p-0 ${locked ? 'text-zinc-500 cursor-not-allowed' : 'text-zinc-50'}`}
        />
        <span className={`ml-1 text-sm font-medium w-6 ${locked ? 'text-zinc-600' : 'text-zinc-400'}`}>{unit}</span>
      </div>
    </div>
  );
};"""

content = content.replace(input_row_old, input_row_new)

# 3. Update Custom Meals Rendering (food item)
custom_food_old = """                      return foodData ? (
                        <div key={`food-${i}`} className="flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
                          <span className="text-sm font-medium text-zinc-300">{foodData.name}</span>
                          <span className="text-sm font-bold text-zinc-50">{item.quantity} {foodData.unit === 'portion' ? 'portion(s)' : foodData.unit.replace('100', '')}</span>
                        </div>
                      ) : null;"""

custom_food_new = """                      return foodData ? (
                        <div key={`food-${i}`} className="flex items-center justify-between p-3 bg-zinc-900 border border-zinc-800 rounded-lg">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-zinc-300">{foodData.name}</span>
                            {getVisualMeasure(foodData.name, item.quantity, foodData.unit) && (
                              <span className="text-xs italic text-zinc-500 mt-0.5">{getVisualMeasure(foodData.name, item.quantity, foodData.unit)}</span>
                            )}
                          </div>
                          <span className="text-sm font-bold text-zinc-50">{item.quantity} {foodData.unit === 'portion' ? 'portion(s)' : foodData.unit.replace('100', '')}</span>
                        </div>
                      ) : null;"""

content = content.replace(custom_food_old, custom_food_new)

with open('src/pages/PlanDuJour.tsx', 'w') as f:
    f.write(content)

print("Patched PlanDuJour.tsx")
