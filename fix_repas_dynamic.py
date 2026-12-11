import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

# Add foods and prepMyMeals to useAppContext
context_old = """  const { settings } = useAppContext();"""
context_new = """  const { settings, foods, prepMyMeals } = useAppContext();"""
content = content.replace(context_old, context_new)

# Add logic for finding allowed items
logic_insert = """
  const allowedFoods = foods.filter(f => !settings.allowedFoodIds || settings.allowedFoodIds.includes(f.id));
  const allowedPmms = prepMyMeals.filter(p => !settings.allowedPmmIds || settings.allowedPmmIds.includes(p.id));

  // Helpers to find specific types of foods from the allowed list
  const wheySource = allowedFoods.find(f => f.name.toLowerCase().includes('whey') || f.name.toLowerCase().includes('protéine'))?.name || "Shaker protéiné";
  
  const leanProteins = [...allowedFoods]
    .filter(f => f.protein > 5 && f.kcal < 200) // relatively lean
    .sort((a, b) => (b.protein / b.kcal) - (a.protein / a.kcal));
  
  const leanestProteinsNames = leanProteins.slice(0, 3).map(f => f.name).join(', ') || 'Sources de protéines maigres';
  const bestLeanProtein = leanProteins.length > 0 ? leanProteins[0].name : 'viande blanche ou poisson maigre';
  
  const lightPmms = [...allowedPmms].sort((a, b) => a.kcal - b.kcal);
  const lightestPmmName = lightPmms.length > 0 ? lightPmms[0].name : 'un plat très léger';

  let approach = '';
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

# find the old logic and replace it
# The old logic starts with "let approach = '';" and ends right before "return ("

old_logic_pattern = re.compile(r'  let approach = \'\';.*?  return \(', re.DOTALL)
content = old_logic_pattern.sub(logic_insert + "\n  return (", content)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Updated RepasLibre for dynamic recommendations")
