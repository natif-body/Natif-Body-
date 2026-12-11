import re

with open('server.ts', 'r') as f:
    content = f.read()

new_route = """
  // API Route for calculating macros
  app.post('/api/calculate-macros', async (req, res) => {
    try {
      const { objective, weightKg, heightCm, intensity } = req.body;
      const aiClient = getAI();

      const prompt = `Un utilisateur a les données suivantes :
Poids : ${weightKg} kg
Taille : ${heightCm || 'Non précisée'} cm
Objectif : ${objective} (sèche, maintien ou prise_de_masse)
Intensité de la diète : ${intensity} (ex: très restrictive, moins intense, etc.)

Calcule de manière réaliste et professionnelle la cible calorique quotidienne (kcal) et la cible en protéines (g) pour cet utilisateur. 
Renvoie UNIQUEMENT un objet JSON valide avec :
- "baseKcal" (nombre entier)
- "proteinTarget" (nombre entier)
Aucun texte supplémentaire, pas de markdown.`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });

      let jsonStr = response.text || '{"baseKcal": 2000, "proteinTarget": 150}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const results = JSON.parse(jsonStr);
      
      res.json(results);
    } catch (error: any) {
      console.error('Error calculating macros:', error);
      res.status(500).json({ error: error.message || 'Failed to calculate macros.' });
    }
  });

"""

target = "  // Vite middleware for development"
if target in content and new_route not in content:
    content = content.replace(target, new_route + target)
    with open('server.ts', 'w') as f:
        f.write(content)
    print("API calculate-macros added")
else:
    print("Could not find target in server.ts")
