import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

# I need to change how approach/whatToEat are set and rendered
old_logic = """  let approach = '';
  let warning = '';
  
  if (estimatedKcal < 800) {
    approach = "Le repas libre est petit. Journée presque normale, tu peux conserver une bonne partie de tes repas habituels (Prep My Meal inclus).";
  } else if (estimatedKcal >= 800 && estimatedKcal < 1000) {
    approach = "Journée presque normale, budget restant élevé. Garde tes protéines hautes sur les autres repas.";
  } else if (estimatedKcal >= 1000 && estimatedKcal < 1300) {
    approach = "Matin: Shaker protéiné. Reste de la journée: Éventuellement 500g de Prep My Meal (type Bowl Thaï) ou Skyr pour caler les protéines selon le budget restant.";
  } else if (estimatedKcal >= 1300 && estimatedKcal < 1600) {
    approach = "Matin: Whey + Fruits rouges + Lait végétal. Dans la journée: 200 à 300g de Skyr pour assurer un minimum de protéines.";
  } else if (estimatedKcal >= 1600 && estimatedKcal < 1900) {
    approach = "Matin: Whey + Fruits rouges + Eau (économiser les calories du lait). Reste de la journée: Skyr uniquement si le budget le permet.";
  } else if (estimatedKcal >= 1900 && estimatedKcal <= 2100) {
    approach = "Petite prise de Whey ou Fruits rouges uniquement. Il sera impossible de garantir les 185g de protéines tout en restant à " + settings.baseKcal + " kcal.";
    warning = "Focus sur le repas libre, accepte de ne pas atteindre ton quota protéique parfait aujourd'hui.";
  } else {
    approach = "Le repas libre dépasse quasiment ton maintien.";
    warning = "Soit tu acceptes de dépasser ta cible calorique (ce qui est ok ponctuellement), soit tu réduis le repas libre. Ne compense PAS par une restriction extrême le lendemain.";
  }"""

new_logic = """  let approach = '';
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
    whatToEat = "• Matin : Shaker protéiné avec de l'eau.\n• Reste de la journée : Un plat très léger (ex: Bowl Thaï) ou 300g à 500g de Skyr / Fromage blanc 0% pour assurer tes protéines.";
  } else if (estimatedKcal >= 1300 && estimatedKcal < 1600) {
    approach = "Gros repas libre. Il reste très peu de calories pour atteindre ta cible globale de la journée.";
    whatToEat = "• Matin : Shaker Whey + Fruits rouges + Eau (sans lait).\n• Reste de la journée : 200 à 300g de Skyr ou de la viande blanche très maigre (blanc de poulet sans gras).";
  } else if (estimatedKcal >= 1600 && estimatedKcal < 1900) {
    approach = "Très gros repas libre (type fast-food complet ou gros resto). Le budget calorique est presque épuisé.";
    whatToEat = "• Matin : Seulement Whey + Eau (économiser les calories du lait).\n• Reste de la journée : Skyr uniquement si ton budget restant le permet. 0 lipide, 0 glucide ajouté sur les autres repas.";
  } else if (estimatedKcal >= 1900 && estimatedKcal <= 2100) {
    approach = "Repas libre extrême. Tu as pratiquement atteint ou dépassé ton maintien calorique journalier en un seul repas.";
    whatToEat = "• Petite prise de Whey avec de l'eau ou quelques fruits rouges uniquement.\nIl sera impossible de garantir ta cible en protéines tout en respectant tes calories.";
    warning = "Focus sur ton repas libre : accepte de ne pas atteindre ton quota protéique parfait aujourd'hui et reprends ta diète normale demain sans culpabiliser.";
  } else {
    approach = "Le repas libre dépasse largement ta cible calorique totale de la journée.";
    whatToEat = "• Ne mange quasiment rien d'autre d'important aujourd'hui si tu veux limiter les dégâts.\n• Peut-être juste un shaker de whey isolé si tu as besoin de couper la faim et apporter des protéines.";
    warning = "Soit tu acceptes de dépasser ta cible calorique (ce qui est ok ponctuellement, profite !), soit tu réduis les quantités de ce repas libre. Surtout, ne compense PAS par une restriction extrême le lendemain.";
  }"""

content = content.replace(old_logic, new_logic)

# UI update
old_ui = """        <div className="pt-6 border-t border-zinc-800">
          <h3 className="text-lg font-bold text-zinc-50 mb-4">Stratégie recommandée</h3>
          
          <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800 flex items-start space-x-4">
            <Utensils className="w-6 h-6 text-zinc-500 flex-shrink-0 mt-1" />
            <p className="text-zinc-300 leading-relaxed">{approach}</p>
          </div>"""

new_ui = """        <div className="pt-6 border-t border-zinc-800">
          <h3 className="text-lg font-bold text-zinc-50 mb-4">Stratégie recommandée</h3>
          
          <div className="bg-zinc-950 p-5 rounded-xl border border-zinc-800 flex flex-col space-y-4">
            <div className="flex items-start space-x-4">
              <Utensils className="w-6 h-6 text-zinc-500 flex-shrink-0 mt-1" />
              <div>
                <p className="text-zinc-50 font-medium mb-1">Conseil global</p>
                <p className="text-zinc-300 leading-relaxed text-sm">{approach}</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-4 border-t border-zinc-800/50 pt-4">
              <svg className="w-6 h-6 text-emerald-500 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <div>
                <p className="text-zinc-50 font-medium mb-1">Quoi manger le reste de la journée ?</p>
                <p className="text-zinc-400 leading-relaxed text-sm whitespace-pre-line">{whatToEat}</p>
              </div>
            </div>
          </div>"""

content = content.replace(old_ui, new_ui)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Updated RepasLibre frontend")
