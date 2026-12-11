import re

with open('server.ts', 'r') as f:
    content = f.read()

new_route = """
  // API Route for Voice Food parsing
  app.post('/api/parse-food-audio', async (req, res) => {
    try {
      const { audioBase64 } = req.body;
      if (!audioBase64) {
        return res.status(400).json({ error: 'Audio is required' });
      }

      const aiClient = getAI();
      const base64Data = audioBase64.split(',')[1] || audioBase64;
      let mimeType = 'audio/webm';
      if (audioBase64.includes(';base64,')) {
        mimeType = audioBase64.split(';')[0].split(':')[1];
      }

      const prompt = `L'utilisateur dicte un ou plusieurs aliments avec leurs valeurs nutritionnelles pour les ajouter à une base de données. 
Identifie les aliments, les calories (kcal), les protéines (g), les glucides (g), les lipides (g) et l'unité (ex: 100g, 1 portion).
Si des valeurs sont manquantes, estime-les pour 100g de cet aliment de manière réaliste.
Renvoie UNIQUEMENT un tableau JSON (sans balises markdown) contenant des objets avec ces clés : "name", "kcal", "protein", "carbs", "fat", "unit".`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  data: base64Data,
                  mimeType: mimeType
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

      let jsonStr = response.text || '[]';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const foods = JSON.parse(jsonStr);

      res.json({ foods });
    } catch (error: any) {
      console.error('Error analyzing audio:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze audio' });
    }
  });
"""

if "/api/parse-food-audio" not in content:
    content = content.replace(
        "// API Route for Blood Test Analysis",
        new_route + "\n\n  // API Route for Blood Test Analysis"
    )

    with open('server.ts', 'w') as f:
        f.write(content)
    print("Added /api/parse-food-audio")
