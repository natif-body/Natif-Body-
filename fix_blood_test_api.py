import re

with open('server.ts', 'r') as f:
    content = f.read()

old_prompt = """      const prompt = `Examine this blood test result document. Identify any nutritional deficiencies or abnormal values that might suggest a deficiency. Recommend suitable dietary supplements to address them. 
Return ONLY a valid JSON array of objects, with each object having the following keys:
- "deficiency" (string): The name of the deficiency or abnormal marker.
- "observation" (string): Brief explanation of what was found in the test.
- "recommendedSupplement" (string): The recommended supplement name.
- "dose" (string): The recommended daily dose (e.g., "1000 IU", "50mg").
- "kcal" (number): Default to 0 for supplements.
Do not include markdown blocks or any other text. Return raw JSON.`;"""

new_prompt = """      const prompt = `Analyse ce compte-rendu d'analyse de sang. 
Extrais les marqueurs biologiques présents. Pour chaque marqueur, indique sa valeur, son unité, et l'intervalle de référence fourni par le laboratoire (min et max).
Catégorise le statut de CHAQUE marqueur en fonction strict des références du laboratoire ("dans la norme", "bas", "haut", "à surveiller", "données insuffisantes"). N'invente pas de plages de référence.

Recherche en particulier (mais pas exclusivement) : vitamine D, ferritine, fer, transferrine, saturation transferrine, vitamine B12, folates, magnésium, calcium, sodium, potassium, zinc, glycémie, HbA1c, cholestérol total, HDL, LDL, triglycérides, TSH, T3, T4, CRP, créatinine, DFG, ASAT, ALAT, GGT, hémoglobine, hématocrite, leucocytes, plaquettes.

Fournis également une "synthesis" (liste de points clés à discuter, vocabulaire prudent, ne pas diagnostiquer).
Et propose des "suggestedSupplements" pertinents avec précaution (ex: pour le fer, précise qu'il faut un avis médical).

Renvoie UNIQUEMENT un objet JSON valide (pas de markdown) avec cette structure :
{
  "date": "YYYY-MM-DD", // ou date trouvée sur le doc, sinon chaîne vide
  "markers": [
    {
      "name": "string",
      "value": "nombre ou chaîne",
      "unit": "string",
      "minRange": "nombre ou chaîne ou null",
      "maxRange": "nombre ou chaîne ou null",
      "status": "dans la norme" | "bas" | "haut" | "à surveiller" | "données insuffisantes"
    }
  ],
  "synthesis": ["point 1", "point 2"],
  "suggestedSupplements": [
    {
      "name": "string",
      "reason": "explication prudente"
    }
  ]
}`;"""

content = content.replace(old_prompt, new_prompt)

old_parse = """      let jsonStr = response.text || '[]';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const results = JSON.parse(jsonStr);
      
      res.json({ results });"""

new_parse = """      let jsonStr = response.text || '{"markers":[]}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      jsonStr = jsonStr.replace(/\\n/g, '\\\\n'); 
      const results = JSON.parse(jsonStr);
      
      res.json(results);"""

content = content.replace(old_parse, new_parse)

with open('server.ts', 'w') as f:
    f.write(content)
print("Updated /api/analyze-blood-test")
