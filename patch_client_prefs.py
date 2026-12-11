import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

old_timing = """                        <label className="block text-xs text-zinc-500 font-medium mb-1">Préférence de répartition</label>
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
                    </div>"""

new_timing = """                        <label className="block text-xs text-zinc-500 font-medium mb-1">Préférence de répartition</label>
                        <select 
                          value={settings.timingPreference || 'equilibre'}
                          onChange={(e) => { updateSettings({ timingPreference: e.target.value }); showToast(); }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="matin">Mange plus le matin</option>
                          <option value="midi">Mange plus le midi</option>
                          <option value="soir">Mange plus le soir</option>
                          <option value="equilibre">Équilibré</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-zinc-500 font-medium mb-1">Type de repas (Solide / Liquide)</label>
                        <select 
                          value={settings.mealTypePreference || 'mixed'}
                          onChange={(e) => { updateSettings({ mealTypePreference: e.target.value as 'solid' | 'liquid' | 'mixed' }); showToast(); }}
                          className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-50 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                        >
                          <option value="mixed">Mixte (Solide & Liquide)</option>
                          <option value="solid">Principalement Solide</option>
                          <option value="liquid">Principalement Liquide (Shakers/Soupes)</option>
                        </select>
                      </div>
                    </div>"""

content = content.replace(old_timing, new_timing)

# Add showToast hook
if "const [showToastAlert, setShowToastAlert] = useState(false);" not in content:
    hook = "const [activeTab, setActiveTab] = useState<'resume' | 'plan' | 'nutrition' | 'suivi' | 'biologie' | 'historique' | 'messages' | 'ia'>('resume');"
    new_hook = """const [activeTab, setActiveTab] = useState<'resume' | 'plan' | 'nutrition' | 'suivi' | 'biologie' | 'historique' | 'messages' | 'ia'>('resume');
  const [showToastAlert, setShowToastAlert] = useState(false);
  
  const showToast = () => {
    setShowToastAlert(true);
    setTimeout(() => setShowToastAlert(false), 2500);
  };"""
    content = content.replace(hook, new_hook)
    
# Hook onChange for other preferences too
content = content.replace("updateSettings({ mealsCount: Number(e.target.value) })", "{ updateSettings({ mealsCount: Number(e.target.value) }); showToast(); }")
content = content.replace("updateSettings({ snacksCount: Number(e.target.value) })", "{ updateSettings({ snacksCount: Number(e.target.value) }); showToast(); }")

# Add the Toast UI element at the bottom of the component
toast_ui = """  return (
    <div className="space-y-6 relative">
      {showToastAlert && (
        <div className="fixed bottom-6 right-6 bg-emerald-500 text-white px-4 py-2 rounded-lg shadow-lg flex items-center z-50 animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 mr-2" />
          <span className="text-sm font-medium">Préférences enregistrées</span>
        </div>
      )}"""
content = content.replace('  return (\n    <div className="space-y-6">', toast_ui)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
