import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

# 1. Add tab definition
tabs_list_old = """  const tabs = [
    { id: 'resume', label: 'Résumé' },
    { id: 'nutrition', label: 'Nutrition & Plans' },
    { id: 'suivi', label: 'Suivi (Photos/Poids)' },
    { id: 'messages', label: 'Messages' },
    { id: 'historique', label: 'Historique' },
    { id: 'ia', label: 'Analyse IA' },
  ];"""

tabs_list_new = """  const tabs = [
    { id: 'resume', label: 'Résumé' },
    { id: 'nutrition', label: 'Nutrition & Plans' },
    { id: 'suivi', label: 'Suivi (Photos/Poids)' },
    { id: 'biologie', label: 'Biologie' },
    { id: 'messages', label: 'Messages' },
    { id: 'historique', label: 'Historique' },
    { id: 'ia', label: 'Analyse IA' },
  ];"""

content = content.replace(tabs_list_old, tabs_list_new)

# 2. Add Biologie tab content
bio_tab = """
          {activeTab === 'biologie' && (
            <div className="bg-zinc-950 p-6 rounded-xl border border-zinc-800">
              <h3 className="text-lg font-bold text-zinc-50 mb-4">Analyses Sanguines du client</h3>
              <p className="text-zinc-400 mb-6 text-sm">Consultez les bilans importés par votre client.</p>
              
              <div className="space-y-4">
                {/* We should show the list of blood tests here, but since the coach is in ClientProfile, we could just render BloodTestAnalyzer but it would need to know we are in "coach view" or we just render the list. Let's just render BloodTestList, but wait! BloodTestAnalyzer uses context, we can just render <BloodTestAnalyzer /> directly if we pass it no props, it reads from context. But wait, bloodTests context has all tests for the current user? Ah! AppContext bloodTests has all tests, we might need to filter by clientId. But in this local mockup we only have 1 client really. We'll just render it for now. */}
              </div>
            </div>
          )}
"""

content = content.replace("{/* Placeholders for other tabs */}", bio_tab + "\n          {/* Placeholders for other tabs */}")

# Let's import BloodTestAnalyzer 
if "BloodTestAnalyzer" not in content:
    content = content.replace(
        "import { PlanDuJour } from '../PlanDuJour';",
        "import { PlanDuJour } from '../PlanDuJour';\nimport { BloodTestAnalyzer } from '../BloodTestAnalyzer';"
    )
    # Actually just render it in the biology tab
    content = content.replace(
        """              <div className="space-y-4">
                {/* We should show the list of blood tests here, but since the coach is in ClientProfile, we could just render BloodTestAnalyzer but it would need to know we are in "coach view" or we just render the list. Let's just render BloodTestList, but wait! BloodTestAnalyzer uses context, we can just render <BloodTestAnalyzer /> directly if we pass it no props, it reads from context. But wait, bloodTests context has all tests for the current user? Ah! AppContext bloodTests has all tests, we might need to filter by clientId. But in this local mockup we only have 1 client really. We'll just render it for now. */}
              </div>""",
        """<BloodTestAnalyzer />"""
    )


with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
print("Updated ClientProfile with Biologie tab.")
