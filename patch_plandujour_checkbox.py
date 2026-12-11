import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

old_block = """        <div>
          <label className="block text-sm font-medium text-zinc-300 mb-2 flex items-center">
            Choisir mon Prep My Meal
            {isLocked('pmm_soir') && <Lock className="w-4 h-4 ml-2 text-zinc-600" />}
          </label>
          <select 
            value={selectedPmmId}
            disabled={isLocked('pmm_soir')}
            onChange={(e) => setSelectedPmmId(e.target.value)}
            className="w-full md:w-1/2 bg-zinc-950 border border-zinc-800 text-zinc-50 text-sm rounded-xl focus:ring-zinc-100 focus:border-zinc-100 block p-3 disabled:text-zinc-500 disabled:cursor-not-allowed"
          >
            {prepMyMeals.map(p => (
              <option key={p.id} value={p.id}>{p.name} ({p.kcal} kcal)</option>
            ))}
            <option value="sans_pmm">Plan sans Prep My Meal (100% Individuel)</option>
          </select>
        </div>"""

new_block = """        <div className="flex flex-col md:flex-row md:items-end gap-6">
          <div className="w-full md:w-1/2">
            <label className="block text-sm font-medium text-zinc-300 mb-2 flex items-center">
              Choisir mon Prep My Meal
              {isLocked('pmm_soir') && <Lock className="w-4 h-4 ml-2 text-zinc-600" />}
            </label>
            <select 
              value={selectedPmmId === 'sans_pmm' ? '' : selectedPmmId}
              disabled={isLocked('pmm_soir') || selectedPmmId === 'sans_pmm'}
              onChange={(e) => setSelectedPmmId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-50 text-sm rounded-xl focus:ring-zinc-100 focus:border-zinc-100 block p-3 disabled:text-zinc-600 disabled:bg-zinc-900/50 disabled:cursor-not-allowed"
            >
              {selectedPmmId === 'sans_pmm' && <option value="">Désactivé (Plan 100% personnalisé)</option>}
              {prepMyMeals.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.kcal} kcal)</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center space-x-3 mb-2 md:mb-3 pb-1">
            <input 
              type="checkbox" 
              id="sans_pmm_check"
              checked={selectedPmmId === 'sans_pmm'}
              disabled={isLocked('pmm_soir')}
              onChange={(e) => setSelectedPmmId(e.target.checked ? 'sans_pmm' : (prepMyMeals[0]?.id || ''))}
              className="w-5 h-5 rounded border-zinc-700 bg-zinc-950 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-zinc-900 disabled:opacity-50 cursor-pointer"
            />
            <label htmlFor="sans_pmm_check" className={`text-sm font-medium cursor-pointer ${selectedPmmId === 'sans_pmm' ? 'text-emerald-400' : 'text-zinc-300'}`}>
              Plan 100% personnalisé sans Prep My Meal
            </label>
          </div>
        </div>"""

content = content.replace(old_block, new_block)

with open('src/pages/PlanDuJour.tsx', 'w') as f:
    f.write(content)
