import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

hook = """        <h2 className="text-2xl font-bold text-zinc-50">Plan du jour</h2>
        
        <div className="flex items-center space-x-3">"""

new_hook = """        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-zinc-50">Plan du jour</h2>
          <button 
            onClick={() => handlePmmChange(selectedPmmId)}
            className="flex items-center px-3 py-1.5 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 rounded-lg text-sm font-medium transition-colors"
          >
            <Settings2 className="w-4 h-4 mr-1.5" />
            Mettre à jour
          </button>
        </div>
        
        <div className="flex items-center space-x-3">"""

content = content.replace(hook, new_hook)

with open('src/pages/PlanDuJour.tsx', 'w') as f:
    f.write(content)
