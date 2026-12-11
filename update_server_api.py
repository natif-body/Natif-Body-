import re

with open('server.ts', 'r') as f:
    content = f.read()

old_prompt_block = """      const prompt = `Un utilisateur a les données suivantes :
Poids : ${weightKg} kg
Taille : ${heightCm || 'Non précisée'} cm
Objectif : ${objective} (sèche, maintien ou prise_de_masse)
Intensité de la diète : ${intensity} (ex: très restrictive, moins intense, etc.)

Calcule de manière réaliste et professionnelle la cible calorique quotidienne (kcal) et la cible en protéines (g) pour cet utilisateur. 
Renvoie UNIQUEMENT un objet JSON valide avec :
- "baseKcal" (nombre entier)
- "proteinTarget" (nombre entier)
Aucun texte supplémentaire, pas de markdown.`;"""

new_prompt_block = """      const prompt = `Un utilisateur a les données suivantes :
Poids : ${weightKg} kg
Taille : ${heightCm || 'Non précisée'} cm
Objectif : ${objective} (sèche, maintien ou prise_de_masse)
Intensité de la diète : ${intensity} (ex: très restrictive, moins intense, etc.)

Calcule de manière réaliste et professionnelle la cible calorique quotidienne (kcal), et les cibles en protéines (g), glucides (g) et lipides (g) pour cet utilisateur.
Respecte la répartition classique et professionnelle :
- Protéines : environ 2g à 2.2g par kg de poids de corps.
- Lipides : environ 1g par kg de poids de corps (ou ~25-30% des calories).
- Glucides : le reste des calories pour atteindre la cible calorique (sachant que 1g Protéine = 4kcal, 1g Lipide = 9kcal, 1g Glucide = 4kcal).

Renvoie UNIQUEMENT un objet JSON valide avec :
- "baseKcal" (nombre entier)
- "proteinTarget" (nombre entier)
- "carbsTarget" (nombre entier)
- "fatsTarget" (nombre entier)
Aucun texte supplémentaire, pas de markdown.`;"""

content = content.replace(old_prompt_block, new_prompt_block)

old_fallback = "      let jsonStr = response.text || '{\"baseKcal\": 2000, \"proteinTarget\": 150}';"
new_fallback = "      let jsonStr = response.text || '{\"baseKcal\": 2000, \"proteinTarget\": 150, \"carbsTarget\": 200, \"fatsTarget\": 65}';"
content = content.replace(old_fallback, new_fallback)

with open('server.ts', 'w') as f:
    f.write(content)
print("Updated server.ts")
