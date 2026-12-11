import re

with open('src/components/DietGenerator.tsx', 'r') as f:
    content = f.read()

# Make it use settings.allowedFoodIds and settings.allowedPmmIds
# We will use settings and updateSettings

content = content.replace("const [selectedFoods, setSelectedFoods] = useState<string[]>([]);", """  const [isLocked, setIsLocked] = useState(true);
  const selectedFoods = settings.allowedFoodIds || foods.map(f => f.id);
  const selectedPmms = settings.allowedPmmIds || prepMyMeals.map(p => p.id);""")

content = content.replace("const [selectedPmms, setSelectedPmms] = useState<string[]>([]);", "")

# The toggles need to call updateSettings
toggle_food_old = """  const toggleFood = (id: string) => {
    setSelectedFoods(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };"""
toggle_food_new = """  const toggleFood = (id: string) => {
    const newFoods = selectedFoods.includes(id) ? selectedFoods.filter(f => f !== id) : [...selectedFoods, id];
    updateSettings({ allowedFoodIds: newFoods });
  };"""
content = content.replace(toggle_food_old, toggle_food_new)

toggle_pmm_old = """  const togglePmm = (id: string) => {
    setSelectedPmms(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };"""
toggle_pmm_new = """  const togglePmm = (id: string) => {
    const newPmms = selectedPmms.includes(id) ? selectedPmms.filter(p => p !== id) : [...selectedPmms, id];
    updateSettings({ allowedPmmIds: newPmms });
  };"""
content = content.replace(toggle_pmm_old, toggle_pmm_new)


# We can remove local targetKcal and targetProt state and use settings directly, since we updated them in ClientProfile
content = content.replace("const [targetKcal, setTargetKcal] = useState(settings.baseKcal || 2000);", "")
content = content.replace("const [targetProt, setTargetProt] = useState(settings.proteinTarget || 150);", "")

# Clean up Kcal and Prot inputs from DietGenerator since they are now in the Resume tab
inputs_old = """      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-zinc-400">Cible Calorique (kcal)</label>
          <input 
            type="number" 
            value={targetKcal} 
            onChange={(e) => setTargetKcal(Number(e.target.value))}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50"
          />
        </div>
        <div className="space-y-3">
          <label className="block text-sm font-medium text-zinc-400">Cible Protéines (g)</label>
          <input 
            type="number" 
            value={targetProt} 
            onChange={(e) => setTargetProt(Number(e.target.value))}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-zinc-50"
          />
        </div>
      </div>"""
content = content.replace(inputs_old, "")

# We need to add a switch/lock toggle inside the header
import_old = "import { Settings2, Plus, UtensilsCrossed, CheckCircle2 } from 'lucide-react';"
import_new = "import { Settings2, Plus, UtensilsCrossed, CheckCircle2, Lock, Unlock } from 'lucide-react';"
content = content.replace(import_old, import_new)

header_old = """      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-zinc-50">Générateur de Diète</h3>
          <p className="text-sm text-zinc-400">Sélectionnez les aliments et plats autorisés pour générer une diète sur-mesure.</p>
        </div>"""
header_new = """      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-zinc-50">Base Aliments & Générateur</h3>
          <p className="text-sm text-zinc-400">Sélectionnez ce qui est autorisé. Les choix modifient automatiquement la génération du plan.</p>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setIsLocked(!isLocked)}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors flex items-center shadow-sm ${isLocked ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' : 'bg-emerald-950/30 text-emerald-500 border border-emerald-900/50 hover:bg-emerald-950/50'}`}
          >
            {isLocked ? (
              <><Lock className="w-4 h-4 mr-2" /> Verrouillé (Coach uniquement)</>
            ) : (
              <><Unlock className="w-4 h-4 mr-2" /> Déverrouillé (Client peut modifier)</>
            )}
          </button>"""
content = content.replace(header_old, header_new)

# Since we replaced the first div of the flex row, we also need to close the div correctly. Let's fix the header completely:
header_full_old = """      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-zinc-50">Générateur de Diète</h3>
          <p className="text-sm text-zinc-400">Sélectionnez les aliments et plats autorisés pour générer une diète sur-mesure.</p>
        </div>
        <button 
          onClick={generateDiet}
          disabled={selectedFoods.length === 0 && selectedPmms.length === 0}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors flex items-center shadow-sm"
        >
          <Settings2 className="w-4 h-4 mr-2" />
          Générer la Diète
        </button>
      </div>"""

header_full_new = """      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h3 className="text-lg font-bold text-zinc-50">Base Aliments & Générateur</h3>
          <p className="text-sm text-zinc-400">Sélectionnez ce qui est autorisé. Le générateur utilisera uniquement ces éléments.</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={() => {
              setIsLocked(!isLocked);
              // Optionnellement on pourrait mettre à jour settings.permissionMode ici
            }}
            className={`px-4 py-2 text-sm font-medium rounded-xl transition-colors flex items-center shadow-sm border ${isLocked ? 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700' : 'bg-emerald-950/30 text-emerald-500 border-emerald-900/50 hover:bg-emerald-950/50'}`}
          >
            {isLocked ? (
              <><Lock className="w-4 h-4 mr-2" /> Sélection Verrouillée</>
            ) : (
              <><Unlock className="w-4 h-4 mr-2" /> Client Autonome</>
            )}
          </button>
          <button 
            onClick={generateDiet}
            disabled={selectedFoods.length === 0 && selectedPmms.length === 0}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-colors flex items-center shadow-sm"
          >
            <Settings2 className="w-4 h-4 mr-2" />
            Générer la Diète
          </button>
        </div>
      </div>"""

# Only replace if we haven't broken the file with the previous partial replacement
# Actually I'll just rewrite the file content and apply regex correctly.

with open('src/components/DietGenerator.tsx', 'w') as f:
    f.write(content)
