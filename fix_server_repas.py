import re

with open('server.ts', 'r') as f:
    content = f.read()

old_prompt = """      const prompt = `Écoute cet audio dans lequel l'utilisateur décrit le plat qu'il va manger (ou qu'il a mangé).
Estime le nombre total de calories pour ce plat. 
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion standard de restaurant ou maison.
Renvoie UNIQUEMENT un objet JSON valide avec DEUX clés :
- "kcal" (nombre entier) : l'estimation calorique.
- "transcript" (chaîne de caractères) : ce que tu as entendu et compris de l'audio (pour confirmer à l'utilisateur).
Aucun autre texte, pas de markdown.`;"""

new_prompt = """      const prompt = `Écoute cet audio dans lequel l'utilisateur décrit le repas libre qu'il va manger (ou qu'il a mangé).
Estime le nombre total de calories pour ce plat le plus précisément possible. 
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion généreuse de restaurant ou maison (ex: un burger classique de brasserie c'est vite 800kcal, avec frites c'est 1200kcal).
Renvoie UNIQUEMENT un objet JSON valide avec DEUX clés :
- "kcal" (nombre entier) : l'estimation calorique totale.
- "transcript" (chaîne de caractères) : Résume exactement ce que tu as entendu ET détaille brièvement le calcul de ton estimation (ex: "Tu as mangé un burger avec frites et un coca. Burger: ~800kcal, Frites: ~400kcal, Coca: ~140kcal. Total: 1340kcal").
Aucun autre texte, pas de markdown.`;"""

content = content.replace(old_prompt, new_prompt)

with open('server.ts', 'w') as f:
    f.write(content)
print("Updated server.ts prompt")
