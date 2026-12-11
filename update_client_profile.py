import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

# Replace tabs list
old_tabs = """        <div className="flex border-b border-zinc-800 overflow-x-auto">
          {[
            { id: 'resume', label: 'Résumé' },
            { id: 'nutrition', label: 'Nutrition' },
            { id: 'generateur', label: 'Générateur de Diète' },
            { id: 'suivi', label: 'Suivi & Check-ins' },
            { id: 'historique', label: 'Historique' },
            { id: 'messages', label: 'Messages' },
            { id: 'ia', label: 'Coach IA' },
          ].map(tab => ("""

new_tabs = """        <div className="flex border-b border-zinc-800 overflow-x-auto">
          {[
            { id: 'resume', label: 'Résumé & Paramètres' },
            { id: 'nutrition', label: 'Nutrition & Générateur' },
            { id: 'suivi', label: 'Suivi & Check-ins' },
            { id: 'historique', label: 'Historique' },
            { id: 'messages', label: 'Messages' },
            { id: 'ia', label: 'Coach IA' },
          ].map(tab => ("""
content = content.replace(old_tabs, new_tabs)

# Modify the activeTab initial state and options
old_state = "const [activeTab, setActiveTab] = useState<'resume' | 'nutrition' | 'generateur' | 'suivi' | 'historique' | 'messages' | 'ia'>('resume');"
new_state = "const [activeTab, setActiveTab] = useState<'resume' | 'nutrition' | 'suivi' | 'historique' | 'messages' | 'ia'>('resume');"
content = content.replace(old_state, new_state)

# Replace the resume tab content (specifically the stats block) to make Kcal and Prot editable
# and add Objective editable

# We need to add updateSettings from useAppContext
if "const { history, messages } = useAppContext();" in content:
    content = content.replace("const { history, messages } = useAppContext();", "const { history, messages, settings, updateSettings, foods, prepMyMeals, mealPlans, updateMealPlan } = useAppContext();\n  const [clientObjective, setClientObjective] = useState(client.objective || 'sèche');\n  const [clientObjectiveDetails, setClientObjectiveDetails] = useState(client.objectiveDetails || '');")

resume_content_old = """                <div>
                  <h3 className="text-lg font-bold text-zinc-50 mb-4">Statistiques</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                      <p className="text-xs text-zinc-500 font-medium mb-1">Poids actuel</p>
                      <p className="text-xl font-bold text-zinc-50">83.8 kg</p>
                    </div>
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                      <p className="text-xs text-zinc-500 font-medium mb-1">Variation 7J</p>
                      <p className="text-xl font-bold text-emerald-400">-0.4 kg</p>
                    </div>
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                      <p className="text-xs text-zinc-500 font-medium mb-1">Adhérence</p>
                      <p className="text-xl font-bold text-zinc-50">92%</p>
                    </div>
                    <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl">
                      <p className="text-xs text-zinc-500 font-medium mb-1">Cible Kcal</p>
                      <p className="text-xl font-bold text-zinc-50">2200 kcal</p>
                    </div>
                  </div>
                </div>"""

resume_content_new = """                <div>
                  <h3 className="text-lg font-bold text-zinc-50 mb-4">Paramètres du Plan Alimentaire</h3>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Objectif Principal</label>
                        <select 
                          value={clientObjective}
                          onChange={(e) => setClientObjective(e.target.value as any)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="sèche">Sèche</option>
                          <option value="maintien">Maintien</option>
                          <option value="prise_de_masse">Prise de masse</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Détails Objectif</label>
                        <input 
                          type="text" 
                          value={clientObjectiveDetails}
                          onChange={(e) => setClientObjectiveDetails(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Calorique (kcal)</label>
                        <input 
                          type="number" 
                          value={settings.baseKcal}
                          onChange={(e) => updateSettings({ baseKcal: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Cible Protéines (g)</label>
                        <input 
                          type="number" 
                          value={settings.proteinTarget}
                          onChange={(e) => updateSettings({ proteinTarget: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>"""

content = content.replace(resume_content_old, resume_content_new)

# Remove the generateur tab mapping and replace nutrition with DietGenerator equivalent inline or new component
content = content.replace("""          {activeTab === 'generateur' && (
            <DietGenerator client={client} />
          )}""", "")

placeholder = """          {['nutrition', 'suivi'].includes(activeTab) && (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
              <Dumbbell className="w-12 h-12 mb-4 text-zinc-700" />
              <p>Section détaillée "{activeTab}" en cours de construction.</p>
            </div>
          )}"""

new_placeholder = """          {activeTab === 'nutrition' && (
            <DietGenerator client={client} />
          )}
          {activeTab === 'suivi' && (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-500">
              <Dumbbell className="w-12 h-12 mb-4 text-zinc-700" />
              <p>Section détaillée "suivi" en cours de construction.</p>
            </div>
          )}"""

content = content.replace(placeholder, new_placeholder)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
