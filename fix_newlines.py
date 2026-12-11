import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

# I will replace the new logic entirely but using backticks for whatToEat

new_logic_str_fixed = """  let approach = '';
  let whatToEat = '';
  let warning = '';
  
  if (estimatedKcal < 800) {
    approach = "Le repas libre est petit. C'est une journée presque normale, tu as beaucoup de marge calorique.";
    whatToEat = "Prends tes repas (Prep My Meal ou classiques) habituels. Tu peux conserver tes sources de glucides et protéines habituelles sur le reste de la journée.";
  } else if (estimatedKcal >= 800 && estimatedKcal < 1000) {
    approach = "Repas libre modéré. Ton budget restant est encore confortable, mais il faut commencer à gérer les graisses et glucides pour le reste de la journée.";
    whatToEat = "Garde tes sources de protéines hautes (poulet, dinde, tofu) sur les autres repas. Limite un peu les glucides en accompagnement (ex: moins de riz/pâtes).";
  } else if (estimatedKcal >= 1000 && estimatedKcal < 1300) {
    approach = "Repas libre conséquent. Le budget restant diminue, l'objectif du reste de la journée est de maximiser l'apport en protéines avec le minimum de calories.";
    whatToEat = `• Matin : Shaker protéiné avec de l'eau.
• Reste de la journée : Un plat très léger (ex: Bowl Thaï) ou 300g à 500g de Skyr / Fromage blanc 0% pour assurer tes protéines.`;
  } else if (estimatedKcal >= 1300 && estimatedKcal < 1600) {
    approach = "Gros repas libre. Il reste très peu de calories pour atteindre ta cible globale de la journée.";
    whatToEat = `• Matin : Shaker Whey + Fruits rouges + Eau (sans lait).
• Reste de la journée : 200 à 300g de Skyr ou de la viande blanche très maigre (blanc de poulet sans gras).`;
  } else if (estimatedKcal >= 1600 && estimatedKcal < 1900) {
    approach = "Très gros repas libre (type fast-food complet ou gros resto). Le budget calorique est presque épuisé.";
    whatToEat = `• Matin : Seulement Whey + Eau (économiser les calories du lait).
• Reste de la journée : Skyr uniquement si ton budget restant le permet. 0 lipide, 0 glucide ajouté sur les autres repas.`;
  } else if (estimatedKcal >= 1900 && estimatedKcal <= 2100) {
    approach = "Repas libre extrême. Tu as pratiquement atteint ou dépassé ton maintien calorique journalier en un seul repas.";
    whatToEat = `• Petite prise de Whey avec de l'eau ou quelques fruits rouges uniquement.
Il sera impossible de garantir ta cible en protéines tout en respectant tes calories.`;
    warning = "Focus sur ton repas libre : accepte de ne pas atteindre ton quota protéique parfait aujourd'hui et reprends ta diète normale demain sans culpabiliser.";
  } else {
    approach = "Le repas libre dépasse largement ta cible calorique totale de la journée.";
    whatToEat = `• Ne mange quasiment rien d'autre d'important aujourd'hui si tu veux limiter les dégâts.
• Peut-être juste un shaker de whey isolé si tu as besoin de couper la faim et apporter des protéines.`;
    warning = "Soit tu acceptes de dépasser ta cible calorique (ce qui est ok ponctuellement, profite !), soit tu réduis les quantités de ce repas libre. Surtout, ne compense PAS par une restriction extrême le lendemain.";
  }"""

# I need to match the broken part. Let's just do a blanket regex search for the if blocks

# Let's write a simple python script to fix the broken strings
content = re.sub(r'whatToEat = "(•.*?)"', lambda m: f'whatToEat = `{m.group(1)}`', content, flags=re.DOTALL)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
