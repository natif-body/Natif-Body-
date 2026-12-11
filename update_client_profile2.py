import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

# ADD 'plan' tab
old_tabs = """        <div className="flex border-b border-zinc-800 overflow-x-auto">
          {[
            { id: 'resume', label: 'Résumé & Paramètres' },
            { id: 'nutrition', label: 'Nutrition & Générateur' },
            { id: 'suivi', label: 'Suivi & Check-ins' },
            { id: 'historique', label: 'Historique' },
            { id: 'messages', label: 'Messages' },
            { id: 'ia', label: 'Coach IA' },
          ].map(tab => ("""

new_tabs = """        <div className="flex border-b border-zinc-800 overflow-x-auto">
          {[
            { id: 'resume', label: 'Résumé & Paramètres' },
            { id: 'plan', label: 'Plan Alimentaire' },
            { id: 'nutrition', label: 'Nutrition & Générateur' },
            { id: 'suivi', label: 'Suivi & Check-ins' },
            { id: 'historique', label: 'Historique' },
            { id: 'messages', label: 'Messages' },
            { id: 'ia', label: 'Coach IA' },
          ].map(tab => ("""

if "{ id: 'plan'" not in content:
    content = content.replace(old_tabs, new_tabs)
    content = content.replace("useState<'resume' | 'nutrition' | 'suivi' | 'historique' | 'messages' | 'ia'>('resume')", "useState<'resume' | 'plan' | 'nutrition' | 'suivi' | 'historique' | 'messages' | 'ia'>('resume')")

# Add PlanDuJour import
if "import { PlanDuJour } from '../PlanDuJour';" not in content:
    content = content.replace("import { DietGenerator } from \"../../components/DietGenerator\";", "import { DietGenerator } from \"../../components/DietGenerator\";\nimport { PlanDuJour } from '../PlanDuJour';")

# Add PlanDuJour tab content
plan_tab = """          {activeTab === 'plan' && (
            <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800">
              <PlanDuJour />
            </div>
          )}
"""
if "activeTab === 'plan'" not in content:
    content = content.replace("{activeTab === 'resume' && (", plan_tab + "          {activeTab === 'resume' && (")

# Update settings in Resume Tab with Height, Weight, Intensity, Intolerances, etc.
# Need to add state variables for new inputs, and a calculate function

imports_old = "import { User as UserIcon, MessageSquare, History, Activity, Lock, Dumbbell, Zap } from 'lucide-react';"
imports_new = "import { User as UserIcon, MessageSquare, History, Activity, Lock, Dumbbell, Zap, Wand2, Loader2 } from 'lucide-react';"
content = content.replace(imports_old, imports_new)

resume_content_old = """                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Objectif Principal</label>"""

resume_content_new = """                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Poids (kg)</label>
                        <input 
                          type="number" 
                          value={settings.weightKg}
                          onChange={(e) => updateSettings({ weightKg: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Taille (cm)</label>
                        <input 
                          type="number" 
                          value={settings.heightCm || ''}
                          onChange={(e) => updateSettings({ heightCm: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          placeholder="Ex: 180"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Objectif Principal</label>"""

content = content.replace(resume_content_old, resume_content_new)


# Now add the AI calculator block after Cible Protéines
ai_calc_old = """                        <input 
                          type="number" 
                          value={settings.proteinTarget}
                          onChange={(e) => updateSettings({ proteinTarget: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>"""

ai_calc_new = """                        <input 
                          type="number" 
                          value={settings.proteinTarget}
                          onChange={(e) => updateSettings({ proteinTarget: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>
                    
                    {/* AI Calculation Block */}
                    <div className="pt-4 border-t border-zinc-800">
                      <h4 className="text-sm font-bold text-emerald-500 flex items-center mb-3">
                        <Wand2 className="w-4 h-4 mr-2" /> Calcul Automatique (IA)
                      </h4>
                      <div className="flex flex-col md:flex-row md:items-end gap-3">
                        <div className="flex-1">
                          <label className="block text-xs text-zinc-500 font-medium mb-1">Intensité de la diète</label>
                          <select 
                            value={settings.dietIntensity || 'moderee'}
                            onChange={(e) => updateSettings({ dietIntensity: e.target.value })}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                          >
                            <option value="tres_peu_restrictive">Sèche - Très peu restrictive</option>
                            <option value="moderee">Modérée</option>
                            <option value="tres_restrictive">Sèche - Très restrictive (Agressif)</option>
                            <option value="maintien_strict">Maintien calorique</option>
                            <option value="pm_legere">Prise de masse - Légère</option>
                            <option value="pm_intense">Prise de masse - Intense</option>
                          </select>
                        </div>
                        <button 
                          onClick={async () => {
                            try {
                              const btn = document.getElementById('ai-calc-btn');
                              if (btn) btn.innerHTML = '<span class="flex items-center"><svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Calcul...</span>';
                              
                              const res = await fetch('/api/calculate-macros', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ 
                                  objective: clientObjective,
                                  weightKg: settings.weightKg,
                                  heightCm: settings.heightCm,
                                  intensity: settings.dietIntensity || 'moderee'
                                })
                              });
                              if (res.ok) {
                                const data = await res.json();
                                updateSettings({ baseKcal: data.baseKcal, proteinTarget: data.proteinTarget });
                              }
                            } catch (e) {}
                            finally {
                              const btn = document.getElementById('ai-calc-btn');
                              if (btn) btn.innerHTML = '<span class="flex items-center"><svg class="w-4 h-4 mr-2" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg> Calculer & Appliquer</span>';
                            }
                          }}
                          id="ai-calc-btn"
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-sm transition-colors flex items-center justify-center whitespace-nowrap"
                        >
                          <span className="flex items-center"><Zap className="w-4 h-4 mr-2" /> Calculer & Appliquer</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Preferences Form */}
                <div>
                  <h3 className="text-lg font-bold text-zinc-50 mb-4">Questionnaire & Préférences Client</h3>
                  <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Nombre de repas par jour</label>
                        <select 
                          value={settings.mealsCount || 3}
                          onChange={(e) => updateSettings({ mealsCount: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="2">2 repas</option>
                          <option value="3">3 repas</option>
                          <option value="4">4 repas</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Nombre de collations</label>
                        <select 
                          value={settings.snacksCount || 1}
                          onChange={(e) => updateSettings({ snacksCount: Number(e.target.value) })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="0">0 collation</option>
                          <option value="1">1 collation</option>
                          <option value="2">2 collations</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Préférence de répartition</label>
                        <select 
                          value={settings.timingPreference || 'equilibre'}
                          onChange={(e) => updateSettings({ timingPreference: e.target.value })}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="matin">Mange plus le matin</option>
                          <option value="midi">Mange plus le midi</option>
                          <option value="soir">Mange plus le soir</option>
                          <option value="equilibre">Équilibré</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-500 font-medium mb-1">Intolérances & Aversions (Séparées par des virgules)</label>
                      <input 
                        type="text" 
                        value={(settings.intolerances || []).join(', ')}
                        onChange={(e) => {
                          const val = e.target.value;
                          const intol = val.split(',').map(s => s.trim()).filter(Boolean);
                          updateSettings({ intolerances: intol });
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        placeholder="Ex: Banane, Lait, Cacahuète, f_banane..."
                      />
                    </div>
                  </div>
                </div>"""

content = content.replace(ai_calc_old, ai_calc_new)


with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
print("Updated ClientProfile.tsx")
