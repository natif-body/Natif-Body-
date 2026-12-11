import re

with open('server.ts', 'r') as f:
    content = f.read()

old_prompt = """      const prompt = `Écoute cet audio dans lequel l'utilisateur décrit le plat qu'il va manger (ou qu'il a mangé).
Estime le nombre total de calories pour ce plat. 
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion standard de restaurant ou maison.
Renvoie UNIQUEMENT un objet JSON valide avec une seule clé "kcal" (nombre entier).
Aucun autre texte, pas de markdown.`;"""

new_prompt = """      const prompt = `Écoute cet audio dans lequel l'utilisateur décrit le plat qu'il va manger (ou qu'il a mangé).
Estime le nombre total de calories pour ce plat. 
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion standard de restaurant ou maison.
Renvoie UNIQUEMENT un objet JSON valide avec DEUX clés :
- "kcal" (nombre entier) : l'estimation calorique.
- "transcript" (chaîne de caractères) : ce que tu as entendu et compris de l'audio (pour confirmer à l'utilisateur).
Aucun autre texte, pas de markdown.`;"""

if old_prompt in content:
    with open('server.ts', 'w') as f:
        f.write(content.replace(old_prompt, new_prompt))
    print("Prompt updated")
else:
    print("Prompt not found")
