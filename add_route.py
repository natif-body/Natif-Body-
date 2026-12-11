import re

with open('server.ts', 'r') as f:
    content = f.read()

new_route = """
  // API Route for Meal Audio Analysis
  app.post('/api/estimate-meal-audio', async (req, res) => {
    try {
      const { audioBase64, mimeType } = req.body;
      if (!audioBase64) {
        return res.status(400).json({ error: 'Audio is required' });
      }

      const aiClient = getAI();

      const prompt = `Écoute cet audio dans lequel l'utilisateur décrit le plat qu'il va manger (ou qu'il a mangé).
Estime le nombre total de calories pour ce plat. 
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion standard de restaurant ou maison.
Renvoie UNIQUEMENT un objet JSON valide avec une seule clé "kcal" (nombre entier).
Aucun autre texte, pas de markdown.`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  data: audioBase64.split(',')[1] || audioBase64,
                  mimeType: mimeType || 'audio/webm'
                }
              },
              { text: prompt }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
        }
      });

      let jsonStr = response.text || '{"kcal": 0}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const results = JSON.parse(jsonStr);
      
      res.json(results);
    } catch (error: any) {
      console.error('Error analyzing audio:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze audio.' });
    }
  });

"""

# Insert before the Vite middleware block
target = "  // Vite middleware for development"
if target in content:
    content = content.replace(target, new_route + target)
    with open('server.ts', 'w') as f:
        f.write(content)
    print("Route added to server.ts")
else:
    print("Could not find target in server.ts")
