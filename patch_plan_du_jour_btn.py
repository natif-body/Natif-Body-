import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

# Add a button to manually trigger handlePmmChange(selectedPmmId)
# We can put it right below the macro stats or next to the 'Plan du jour' title.
hook = """      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-zinc-50">Plan du jour</h2>
        <div className="flex items-center space-x-2">"""

new_hook = """      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-zinc-50">Plan du jour</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => handlePmmChange(selectedPmmId)}
            className="flex items-center px-4 py-2 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 rounded-xl text-sm font-medium transition-colors"
          >
            <Settings2 className="w-4 h-4 mr-2" />
            Optimiser les quantités (IA)
          </button>"""

if "Optimiser les quantités (IA)" not in content:
    content = content.replace(hook, new_hook)
    
    # ensure Settings2 is imported from lucide-react
    if "Settings2" not in content:
        content = content.replace("export const PlanDuJour", "import { Settings2 } from 'lucide-react';\nexport const PlanDuJour")

with open('src/pages/PlanDuJour.tsx', 'w') as f:
    f.write(content)
