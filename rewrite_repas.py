import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

# 1. Update the processAudio transcript popup
process_audio_old = """        if (data.transcript) {
          setTranscript(data.transcript);
        }"""
process_audio_new = """        if (data.transcript) {
          setTranscript(data.transcript);
          setTimeout(() => setTranscript(null), 8000);
        }"""
content = content.replace(process_audio_old, process_audio_new)

# 2. Add fixed popup back in and remove inline one
ui_transcript_inline = """          {transcript && (
            <div className="mt-6 bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-start">
                <Mic className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold text-zinc-50 mb-2">Détail de l'estimation :</p>
                  <p className="text-sm text-zinc-300 italic whitespace-pre-line">"{transcript}"</p>
                </div>
              </div>
            </div>
          )}"""

content = content.replace(ui_transcript_inline, "")

ui_transcript_popup = """      {transcript && (
        <div className="fixed bottom-6 right-6 max-w-sm bg-zinc-800 border border-emerald-900 shadow-xl rounded-xl p-4 animate-in fade-in slide-in-from-bottom-4 z-50">
          <div className="flex items-start">
            <Mic className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-zinc-50 mb-1">J'ai bien entendu :</p>
              <p className="text-sm text-zinc-300 italic">"{transcript}"</p>
            </div>
          </div>
        </div>
      )}
"""
# Insert before return (
content = content.replace("  return (", ui_transcript_popup + "  return (")

# 3. Refactor logic to use MealPlanRow table
logic_old = """  let approach = '';
  let whatToEat = '';
  let warning = '';
  
  // Find objects instead of strings
  const wheyObj = allowedFoods.find(f => f.name.toLowerCase().includes('whey') || f.name.toLowerCase().includes('protéine'));
  const wheyName = wheyObj ? wheyObj.name : "Shaker protéiné";
  const pmmObj = allowedPmms.length > 0 ? allowedPmms.reduce((prev, curr) => (prev.kcal < curr.kcal) ? prev : curr) : null;
  const leanObj = allowedFoods.filter(f => f.protein > 5 && f.kcal < 200).sort((a, b) => (b.protein / b.kcal) - (a.protein / a.kcal))[0];
  const leanName = leanObj ? leanObj.name : 'Viande blanche ou poisson maigre';
  
  if (budgetRestant <= 0) {
    approach = "Le repas libre dépasse largement ta cible calorique totale de la journée.";
    whatToEat = `• Ne mange quasiment rien d'autre d'important aujourd'hui si tu veux limiter les dégâts.
• Peut-être juste 30g de ${wheyName} si tu as besoin de couper la faim et apporter des protéines (${Math.round((30 / 100) * (wheyObj ? wheyObj.kcal : 380))} kcal).`;
    warning = "Accepte de dépasser ta cible calorique aujourd'hui. Surtout, ne compense PAS par une restriction extrême le lendemain.";
  } else if (budgetRestant < 500) {
    approach = "Gros repas libre. Il reste très peu de calories pour atteindre ta cible globale de la journée.";
    
    if (wheyObj && leanObj) {
      const wheyAmount = Math.floor((budgetRestant / 2 / wheyObj.kcal) * 100);
      const wheyKcal = Math.round((wheyAmount / 100) * wheyObj.kcal);
      const leanAmount = Math.floor((budgetRestant / 2 / leanObj.kcal) * 100);
      const leanKcal = Math.round((leanAmount / 100) * leanObj.kcal);
      whatToEat = `• Matin/Collation : ~${wheyAmount}g de ${wheyName} avec de l'eau (${wheyKcal} kcal).
• Reste de la journée : Uniquement ~${leanAmount}g de ${leanName} pour caler tes protéines sans exploser le budget (${leanKcal} kcal).`;
    } else {
      whatToEat = `• Concentre-toi sur tes protéines : privilégie ${leanName} ou ${wheyName}.`;
    }
  } else if (budgetRestant < 1000) {
    approach = "Repas libre conséquent. L'objectif du reste de la journée est d'assurer tes protéines avec le minimum de calories.";
    
    if (pmmObj && wheyObj) {
      const shakerKcal = Math.round((30 / 100) * wheyObj.kcal);
      const remainingForPmm = budgetRestant - shakerKcal;
      const pmmAmount = Math.floor((remainingForPmm / pmmObj.kcal) * 1000);
      const pmmKcal = Math.round((pmmAmount / 1000) * pmmObj.kcal);
      
      whatToEat = `• Matin : 30g de ${wheyName} avec de l'eau (${shakerKcal} kcal).
• Repas principal : ~${pmmAmount}g de ${pmmObj.name} (${pmmKcal} kcal). (Ajusté pour rentrer pile dans ton budget restant)`;
    } else if (leanObj) {
      const leanAmount = Math.floor((budgetRestant / leanObj.kcal) * 100);
      const leanKcal = Math.round((leanAmount / 100) * leanObj.kcal);
      whatToEat = `• Répartis ton budget restant : environ ${leanAmount}g de ${leanName} pour faire le plein de protéines (${leanKcal} kcal).`;
    } else {
      whatToEat = `• Concentre-toi sur tes protéines maigres pour le reste de tes calories.`;
    }
  } else {
    approach = "Repas libre modéré ou petit. Tu as encore une bonne marge calorique pour le reste de la journée.";
    
    if (pmmObj && wheyObj) {
      const shakerKcal = Math.round((30 / 100) * wheyObj.kcal);
      whatToEat = `• Tu peux prendre tes repas habituels.
• Exemple : 1 portion normale de ${pmmObj.name} (${pmmObj.kcal} kcal) + 30g de ${wheyName} (${shakerKcal} kcal). Il te restera même des calories pour tes autres repas.`;
    } else {
      whatToEat = `• Prends tes repas habituels. Tu peux conserver tes sources de glucides et protéines habituelles sur le reste de la journée (${leanName}).`;
    }
  }"""

logic_new = """  let approach = '';
  let warning = '';
  let mealPlan: { time: string; name: string; amount: string; kcal: number }[] = [];
  
  // Find objects instead of strings
  const wheyObj = allowedFoods.find(f => f.name.toLowerCase().includes('whey') || f.name.toLowerCase().includes('protéine'));
  const pmmObj = allowedPmms.length > 0 ? allowedPmms.reduce((prev, curr) => (prev.kcal < curr.kcal) ? prev : curr) : null;
  const leanObj = allowedFoods.filter(f => f.protein > 5 && f.kcal < 200).sort((a, b) => (b.protein / b.kcal) - (a.protein / a.kcal))[0];
  const carbObj = allowedFoods.filter(f => f.carbs > 15 && f.kcal < 400).sort((a, b) => b.carbs - a.carbs)[0];
  
  if (estimatedKcal !== '' && estimatedKcal > 0) {
    if (budgetRestant <= 0) {
      approach = "Le repas libre dépasse largement ta cible calorique totale de la journée.";
      warning = "Accepte de dépasser ta cible calorique aujourd'hui. Surtout, ne compense PAS par une restriction extrême le lendemain.";
      if (wheyObj) {
        mealPlan.push({
          time: 'Coupe-faim',
          name: wheyObj.name,
          amount: '30g',
          kcal: Math.round((30 / 100) * wheyObj.kcal)
        });
      }
    } else {
      let currentBudget = budgetRestant;
      
      // 1. Collation (Whey)
      if (wheyObj && currentBudget > 150) {
        const wheyKcal = Math.round((30 / 100) * wheyObj.kcal);
        mealPlan.push({ time: 'Collation', name: wheyObj.name, amount: '30g', kcal: wheyKcal });
        currentBudget -= wheyKcal;
      }
      
      // 2. Repas Principal (PMM)
      if (pmmObj && currentBudget > 400) {
        // Allocate up to 65% of remaining budget, or 100% if we don't have lean/carbs
        const targetKcal = currentBudget > 800 && leanObj ? Math.floor(currentBudget * 0.65) : currentBudget;
        const pmmAmount = Math.floor((targetKcal / pmmObj.kcal) * 1000); // PMM is typically per 1000g
        const pmmKcal = Math.round((pmmAmount / 1000) * pmmObj.kcal);
        mealPlan.push({ time: 'Repas principal', name: pmmObj.name, amount: `${pmmAmount}g`, kcal: pmmKcal });
        currentBudget -= pmmKcal;
      }
      
      // 3. Autre repas (Lean Protein + Carbs)
      if (currentBudget > 100) {
        if (leanObj && carbObj && currentBudget > 300) {
          const proteinKcal = Math.floor(currentBudget * 0.6);
          const carbKcal = currentBudget - proteinKcal;
          
          const leanAmount = Math.floor((proteinKcal / leanObj.kcal) * 100);
          const leanKcalReal = Math.round((leanAmount / 100) * leanObj.kcal);
          
          const carbAmount = Math.floor((carbKcal / carbObj.kcal) * 100);
          const carbKcalReal = Math.round((carbAmount / 100) * carbObj.kcal);
          
          mealPlan.push({ time: 'Repas 2 (Protéines)', name: leanObj.name, amount: `${leanAmount}g`, kcal: leanKcalReal });
          mealPlan.push({ time: 'Repas 2 (Glucides)', name: carbObj.name, amount: `${carbAmount}g`, kcal: carbKcalReal });
          
        } else if (leanObj) {
          const leanAmount = Math.floor((currentBudget / leanObj.kcal) * 100);
          const leanKcalReal = Math.round((leanAmount / 100) * leanObj.kcal);
          mealPlan.push({ time: 'Repas 2 (Protéines)', name: leanObj.name, amount: `${leanAmount}g`, kcal: leanKcalReal });
        } else if (pmmObj) {
          // If no raw foods, just add a second PMM to fill the rest
          const pmmAmount = Math.floor((currentBudget / pmmObj.kcal) * 1000);
          const pmmKcal = Math.round((pmmAmount / 1000) * pmmObj.kcal);
          mealPlan.push({ time: 'Repas 2', name: pmmObj.name, amount: `${pmmAmount}g`, kcal: pmmKcal });
        }
      }
      
      if (budgetRestant < 800) {
        approach = "Gros repas libre. Il reste très peu de calories pour atteindre ta cible globale de la journée.";
      } else if (budgetRestant < 1500) {
        approach = "Repas libre conséquent. L'objectif du reste de la journée est d'assurer tes protéines avec le minimum de calories.";
      } else {
        approach = "Repas libre modéré ou petit. Tu as encore une bonne marge calorique pour le reste de la journée.";
      }
    }
  }"""

# Need to replace by regex since we have changing whitespaces and it spans a lot
pattern = re.compile(r'  let approach = \'\';.*?  return \(', re.DOTALL)
content = pattern.sub(logic_new + "\n  return (", content)

# 4. Render Table instead of string
ui_old = """              <div>
                <p className="text-zinc-50 font-medium mb-1">Quoi manger le reste de la journée ?</p>
                <p className="text-zinc-400 leading-relaxed text-sm whitespace-pre-line">{whatToEat}</p>
              </div>"""

ui_new = """              <div className="w-full">
                <p className="text-zinc-50 font-medium mb-3">Quoi manger le reste de la journée ?</p>
                {mealPlan.length > 0 ? (
                  <div className="border border-zinc-800 rounded-xl overflow-hidden w-full">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-zinc-900/50 text-zinc-400">
                        <tr>
                          <th className="px-4 py-3 font-medium">Moment</th>
                          <th className="px-4 py-3 font-medium">Aliment</th>
                          <th className="px-4 py-3 font-medium text-right">Quantité</th>
                          <th className="px-4 py-3 font-medium text-right">Calories</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/50 text-zinc-300">
                        {mealPlan.map((row, idx) => (
                          <tr key={idx} className="bg-zinc-950/30">
                            <td className="px-4 py-3">{row.time}</td>
                            <td className="px-4 py-3 text-zinc-100 font-medium">{row.name}</td>
                            <td className="px-4 py-3 text-right">{row.amount}</td>
                            <td className="px-4 py-3 text-right text-emerald-400">{row.kcal} kcal</td>
                          </tr>
                        ))}
                        <tr className="bg-zinc-900 text-zinc-50">
                          <td colSpan={3} className="px-4 py-3 text-right font-medium">Total planifié :</td>
                          <td className="px-4 py-3 text-right font-bold text-emerald-400">
                            {mealPlan.reduce((acc, row) => acc + row.kcal, 0)} kcal
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-zinc-400 leading-relaxed text-sm whitespace-pre-line">Aucun budget restant ou aliment adapté disponible.</p>
                )}
              </div>"""

content = content.replace(ui_old, ui_new)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Rewrote RepasLibre for precise meal plan table")
