import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

logic_old = """  let approach = '';
  let whatToEat = '';
  let warning = '';
  
  if (estimatedKcal < 800) {
    approach = "Le repas libre est petit. C'est une journée presque normale, tu as beaucoup de marge calorique.";
    whatToEat = `Prends tes repas habituels. Tu peux conserver tes sources de glucides et protéines habituelles sur le reste de la journée.`;
  } else if (estimatedKcal >= 800 && estimatedKcal < 1000) {
    approach = "Repas libre modéré. Ton budget restant est encore confortable, mais il faut commencer à gérer les graisses et glucides pour le reste de la journée.";
    whatToEat = `Garde tes sources de protéines hautes (${leanestProteinsNames}) sur les autres repas. Limite un peu les glucides en accompagnement.`;
  } else if (estimatedKcal >= 1000 && estimatedKcal < 1300) {
    approach = "Repas libre conséquent. Le budget restant diminue, l'objectif du reste de la journée est de maximiser l'apport en protéines avec le minimum de calories.";
    whatToEat = `• Matin : ${wheySource} avec de l'eau.
• Reste de la journée : ${lightestPmmName} ou ${bestLeanProtein} pour assurer tes protéines.`;
  } else if (estimatedKcal >= 1300 && estimatedKcal < 1600) {
    approach = "Gros repas libre. Il reste très peu de calories pour atteindre ta cible globale de la journée.";
    whatToEat = `• Matin : ${wheySource} + Eau (sans lait).
• Reste de la journée : Uniquement ${bestLeanProtein}.`;
  } else if (estimatedKcal >= 1600 && estimatedKcal < 1900) {
    approach = "Très gros repas libre (type fast-food complet ou gros resto). Le budget calorique est presque épuisé.";
    whatToEat = `• Matin : Seulement ${wheySource} + Eau.
• Reste de la journée : ${bestLeanProtein} uniquement si ton budget restant le permet. 0 lipide, 0 glucide ajouté sur les autres repas.`;
  } else if (estimatedKcal >= 1900 && estimatedKcal <= 2100) {
    approach = "Repas libre extrême. Tu as pratiquement atteint ou dépassé ton maintien calorique journalier en un seul repas.";
    whatToEat = `• Petite prise de ${wheySource} avec de l'eau.
Il sera impossible de garantir ta cible en protéines tout en respectant tes calories.`;
    warning = "Focus sur ton repas libre : accepte de ne pas atteindre ton quota protéique parfait aujourd'hui et reprends ta diète normale demain sans culpabiliser.";
  } else {
    approach = "Le repas libre dépasse largement ta cible calorique totale de la journée.";
    whatToEat = `• Ne mange quasiment rien d'autre d'important aujourd'hui si tu veux limiter les dégâts.
• Peut-être juste un ${wheySource} si tu as besoin de couper la faim et apporter des protéines.`;
    warning = "Soit tu acceptes de dépasser ta cible calorique (ce qui est ok ponctuellement, profite !), soit tu réduis les quantités de ce repas libre. Surtout, ne compense PAS par une restriction extrême le lendemain.";
  }"""

logic_new = """  let approach = '';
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

content = content.replace(logic_old, logic_new)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Updated RepasLibre for exact prorata")
