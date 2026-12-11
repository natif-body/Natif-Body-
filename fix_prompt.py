import re

with open('server.ts', 'r') as f:
    content = f.read()

old_prompt = """      const prompt = `Écoute cet audio dans lequel l'utilisateur décrit le repas libre qu'il va manger (ou qu'il a mangé).
Estime le nombre total de calories pour ce plat le plus précisément possible. 
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion généreuse de restaurant ou maison (ex: un burger classique de brasserie c'est vite 800kcal, avec frites c'est 1200kcal).
Renvoie UNIQUEMENT un objet JSON valide avec DEUX clés :
- "kcal" (nombre entier) : l'estimation calorique totale.
- "transcript" (chaîne de caractères) : Résume exactement ce que tu as entendu ET détaille brièvement le calcul de ton estimation (ex: "Tu as mangé un burger avec frites et un coca. Burger: ~800kcal, Frites: ~400kcal, Coca: ~140kcal. Total: 1340kcal").
Aucun autre texte, pas de markdown.`;"""

new_prompt = """      const prompt = `Écoute cet audio dans lequel l'utilisateur décrit le repas libre qu'il va manger (ou qu'il a mangé).
Estime le nombre total de calories pour ce plat le plus précisément possible.
IMPORTANT : Tu dois impérativement indiquer le contenu exact du vocal (ex: "Tu m'as dit avoir mangé un kebab, plus des frites, plus une sauce blanche").
Puis, tu DOIS détailler l'estimation calorique de TOUS ces éléments, un par un, à chaque fois, avant de donner le total.
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion généreuse de restaurant ou maison.
Renvoie UNIQUEMENT un objet JSON valide avec DEUX clés :
- "kcal" (nombre entier) : l'estimation calorique totale.
- "transcript" (chaîne de caractères) : Résume le vocal et donne le calcul de chaque élément. Exemple : "J'ai bien entendu : un kebab, des frites, et une sauce blanche. Voici l'estimation : Kebab (~850 kcal), Frites (~400 kcal), Sauce blanche (~150 kcal). Total : 1400 kcal."
Aucun autre texte, pas de markdown.`;"""

content = content.replace(old_prompt, new_prompt)

with open('server.ts', 'w') as f:
    f.write(content)
print("Updated prompt in server.ts")
