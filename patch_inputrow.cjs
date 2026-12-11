const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

const inputRowTarget = `const InputRow = ({ label, value, unit, step = 1, onChange, locked, onRequestChange }: { label: string, value: number, unit: string, step?: number, onChange: (v: number) => void, locked?: boolean, onRequestChange?: () => void }) => {
  const visualMeasure = getVisualMeasure(label, value, unit);
  return (
    <div className={\`flex items-center justify-between p-3 rounded-lg border \${locked ? 'bg-zinc-950/50 border-zinc-800' : 'bg-zinc-900 border-zinc-800 focus-within:ring-1 focus-within:ring-zinc-100'}\`}>
      <div className="flex flex-col">
        <div className="flex items-center">
          {locked && (
            <button onClick={onRequestChange} className="mr-2 text-zinc-500 hover:text-emerald-500 transition-colors" title="Demander une modification au coach">
              <Lock className="w-4 h-4" />
            </button>
          )}
          <span className={\`text-sm font-medium truncate pr-2 \${locked ? 'text-zinc-500' : 'text-zinc-300'}\`}>{label}</span>
        </div>
        {visualMeasure && (
          <span className={\`text-xs italic mt-0.5 \${locked ? 'text-zinc-600' : 'text-zinc-500'}\`}>{visualMeasure}</span>
        )}
      </div>`;

const inputRowReplacement = `const InputRow = ({ label, value, unit, step = 1, onChange, locked, onRequestChange, macros }: { label: string, value: number, unit: string, step?: number, onChange: (v: number) => void, locked?: boolean, onRequestChange?: () => void, macros?: {kcal: number, protein: number, carbs: number, fat: number} }) => {
  const visualMeasure = getVisualMeasure(label, value, unit);
  return (
    <div className={\`flex items-center justify-between p-3 rounded-lg border \${locked ? 'bg-zinc-950/50 border-zinc-800' : 'bg-zinc-900 border-zinc-800 focus-within:ring-1 focus-within:ring-zinc-100'}\`}>
      <div className="flex flex-col">
        <div className="flex items-center">
          {locked && (
            <button onClick={onRequestChange} className="mr-2 text-zinc-500 hover:text-emerald-500 transition-colors" title="Demander une modification au coach">
              <Lock className="w-4 h-4" />
            </button>
          )}
          <span className={\`text-sm font-medium truncate pr-2 \${locked ? 'text-zinc-500' : 'text-zinc-300'}\`}>{label}</span>
        </div>
        {macros && (
          <span className="text-xs text-zinc-500 mt-0.5">
            {Math.round(macros.kcal)} kcal • {Math.round(macros.protein)}g P • {Math.round(macros.carbs)}g G • {Math.round(macros.fat)}g L
          </span>
        )}
        {visualMeasure && (
          <span className={\`text-xs italic mt-0.5 \${locked ? 'text-zinc-600' : 'text-zinc-500'}\`}>{visualMeasure}</span>
        )}
      </div>`;

code = code.replace(inputRowTarget, inputRowReplacement);
fs.writeFileSync('src/pages/PlanDuJour.tsx', code);
console.log('Patched InputRow definition');
