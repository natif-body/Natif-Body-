import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

logic_old = """  if (budgetRestant <= 0) {
    approach = "Le repas libre dépasse largement ta cible calorique totale de la journée.";
    whatToEat = `• Ne mange quasiment rien d'autre d'important aujourd'hui si tu veux limiter les dégâts.
• Peut-être juste 30g de ${wheyName} si tu as besoin de couper la faim et apporter des protéines.`;
    warning = "Accepte de dépasser ta cible calorique aujourd'hui. Surtout, ne compense PAS par une restriction extrême le lendemain.";
  } else if (budgetRestant < 500) {
    approach = "Gros repas libre. Il reste très peu de calories pour atteindre ta cible globale de la journée.";
    
    // We only have budget for whey or lean protein
    if (wheyObj && leanObj) {
      const wheyAmount = Math.floor((budgetRestant / 2 / wheyObj.kcal) * 100);
      const leanAmount = Math.floor((budgetRestant / 2 / leanObj.kcal) * 100);
      whatToEat = `• Matin/Collation : ~${wheyAmount}g de ${wheyName} avec de l'eau.
• Reste de la journée : Uniquement ~${leanAmount}g de ${leanName} pour caler tes protéines sans exploser le budget.`;
    } else {
      whatToEat = `• Concentre-toi sur tes protéines : privilégie ${leanName} ou ${wheyName}.`;
    }
  } else if (budgetRestant < 1000) {
    approach = "Repas libre conséquent. L'objectif du reste de la journée est d'assurer tes protéines avec le minimum de calories.";
    
    if (pmmObj && wheyObj) {
      // Allow 1 shaker + prorata of PMM
      const shakerKcal = (30 / 100) * wheyObj.kcal;
      const remainingForPmm = budgetRestant - shakerKcal;
      // PMM is per 1000g ? The type says so, but let's just assume kcal is for the whole standard portion of 1000g
      const pmmAmount = Math.floor((remainingForPmm / pmmObj.kcal) * 1000);
      
      whatToEat = `• Matin : 30g de ${wheyName} avec de l'eau.
• Repas principal : ~${pmmAmount}g de ${pmmObj.name}. (Ajusté pour rentrer pile dans ton budget restant)`;
    } else if (leanObj) {
      const leanAmount = Math.floor((budgetRestant / leanObj.kcal) * 100);
      whatToEat = `• Répartis ton budget restant : environ ${leanAmount}g de ${leanName} pour faire le plein de protéines.`;
    } else {
      whatToEat = `• Concentre-toi sur tes protéines maigres pour le reste de tes calories.`;
    }
  } else {
    approach = "Repas libre modéré ou petit. Tu as encore une bonne marge calorique pour le reste de la journée.";
    
    if (pmmObj && wheyObj) {
      whatToEat = `• Tu peux prendre tes repas habituels.
• Exemple : 1 portion normale de ${pmmObj.name} + tes ${wheyName} habituels. Il te restera même des calories pour tes autres repas.`;
    } else {
      whatToEat = `• Prends tes repas habituels. Tu peux conserver tes sources de glucides et protéines habituelles sur le reste de la journée (${leanName}).`;
    }
  }"""

logic_new = """  if (budgetRestant <= 0) {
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

content = content.replace(logic_old, logic_new)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Added exact calories to whatToEat")
