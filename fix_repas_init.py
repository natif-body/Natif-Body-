import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

# 1. Update useState
content = content.replace(
    "const [estimatedKcal, setEstimatedKcal] = useState<number>(1200);",
    "const [estimatedKcal, setEstimatedKcal] = useState<number | ''>('');"
)

# 2. Update budget calculation
content = content.replace(
    "const budgetRestant = settings.baseKcal - estimatedKcal;",
    "const budgetRestant = settings.baseKcal - (Number(estimatedKcal) || 0);"
)

# 3. Update input value and onChange
input_old = """              <input 
                type="number" 
                value={estimatedKcal}
                onChange={(e) => setEstimatedKcal(Number(e.target.value))}
                step={100}
                className="w-32 bg-zinc-950 border border-zinc-800 text-zinc-50 text-lg font-bold rounded-xl focus:ring-zinc-100 focus:border-zinc-100 block p-3"
              />"""

input_new = """              <input 
                type="number" 
                value={estimatedKcal}
                onChange={(e) => setEstimatedKcal(e.target.value === '' ? '' : Number(e.target.value))}
                step={100}
                placeholder="0"
                className="w-32 bg-zinc-950 border border-zinc-800 text-zinc-50 text-lg font-bold rounded-xl focus:ring-zinc-100 focus:border-zinc-100 block p-3"
              />"""

content = content.replace(input_old, input_new)

# 4. Hide strategy section if no estimation
strategy_old = """        <div className="pt-6 border-t border-zinc-800">
          <h3 className="text-lg font-bold text-zinc-50 mb-4">Stratégie recommandée</h3>
          
          <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800 flex flex-col space-y-4">
            <div className="flex items-start space-x-4">
              <Utensils className="w-6 h-6 text-zinc-500 flex-shrink-0 mt-1" />
              <div>
                <p className="text-zinc-50 font-medium mb-1">Conseil global</p>
                <p className="text-zinc-300 leading-relaxed text-sm">{approach}</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4 border-t border-zinc-800/50 pt-4">
              <svg className="w-6 h-6 text-emerald-500 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <div>
                <p className="text-zinc-50 font-medium mb-1">Quoi manger le reste de la journée ?</p>
                <p className="text-zinc-400 leading-relaxed text-sm whitespace-pre-line">{whatToEat}</p>
              </div>
            </div>
          </div>
          {warning && (
            <div className="mt-4 bg-amber-950/30 p-4 rounded-xl border border-amber-900/50 flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-400">{warning}</p>
            </div>
          )}
        </div>"""

strategy_new = """        {estimatedKcal !== '' && estimatedKcal > 0 && (
          <div className="pt-6 border-t border-zinc-800 animate-in fade-in slide-in-from-top-4">
            <h3 className="text-lg font-bold text-zinc-50 mb-4">Stratégie recommandée</h3>
            
            <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800 flex flex-col space-y-4">
              <div className="flex items-start space-x-4">
                <Utensils className="w-6 h-6 text-zinc-500 flex-shrink-0 mt-1" />
                <div>
                  <p className="text-zinc-50 font-medium mb-1">Conseil global</p>
                  <p className="text-zinc-300 leading-relaxed text-sm">{approach}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4 border-t border-zinc-800/50 pt-4">
                <svg className="w-6 h-6 text-emerald-500 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <div>
                  <p className="text-zinc-50 font-medium mb-1">Quoi manger le reste de la journée ?</p>
                  <p className="text-zinc-400 leading-relaxed text-sm whitespace-pre-line">{whatToEat}</p>
                </div>
              </div>
            </div>
            {warning && (
              <div className="mt-4 bg-amber-950/30 p-4 rounded-xl border border-amber-900/50 flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-400">{warning}</p>
              </div>
            )}
          </div>
        )}"""

content = content.replace(strategy_old, strategy_new)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Applied changes.")
