import re

with open('server.ts', 'r') as f:
    content = f.read()

old_audio_route = """  // API Route for Voice Food parsing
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
  });"""

new_routes = """
  // API Route for Voice Food parsing (Auto-estimation)
  app.post('/api/parse-food-audio', async (req, res) => {
    try {
      const { audioBase64 } = req.body;
      if (!audioBase64) { return res.status(400).json({ error: 'Audio is required' }); }
      
      const aiClient = getAI();
      const base64Data = audioBase64.split(',')[1] || audioBase64;
      let mimeType = 'audio/webm';
      if (audioBase64.includes(';base64,')) { mimeType = audioBase64.split(';')[0].split(':')[1]; }

      const prompt = `L'utilisateur dicte vocalement des aliments qu'il souhaite ajouter à sa base de données (ex: "un oeuf dur et un avocat"). 
Identifie tous les aliments mentionnés. 
Tu DOIS estimer AUTOMATIQUEMENT leurs valeurs nutritionnelles (calories, protéines, glucides, lipides) pour 100g ou pour 1 portion standard.
L'utilisateur s'attend à ce que tu connaisses ces valeurs.
Renvoie UNIQUEMENT un tableau JSON contenant des objets avec ces clés : "name", "kcal", "protein", "carbs", "fat", "unit".`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [{ role: 'user', parts: [{ inlineData: { data: base64Data, mimeType } }, { text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });

      let jsonStr = response.text || '[]';
      const foods = JSON.parse(jsonStr.replace(/```json/g, '').replace(/```/g, '').trim());
      res.json({ foods });
    } catch (error: any) {
      console.error('Error analyzing audio:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze audio' });
    }
  });

  // API Route for Food Autocomplete (Infinite DB via AI)
  app.post('/api/search-food-autocomplete', async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) return res.status(400).json({ error: 'Query is required' });

      const aiClient = getAI();
      const prompt = `L'utilisateur recherche un aliment ou plat commençant par ou ressemblant à : "${query}".
Génère 3 à 5 suggestions ultra-pertinentes. Pour chaque suggestion, fournis les vraies valeurs nutritionnelles estimées pour 100g.
Renvoie UNIQUEMENT un tableau JSON avec les clés: "name", "kcal", "protein", "carbs", "fat", "unit" (utilise "100g" par défaut).`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      let jsonStr = response.text || '[]';
      const suggestions = JSON.parse(jsonStr.replace(/```json/g, '').replace(/```/g, '').trim());
      res.json({ suggestions });
    } catch (error: any) {
      console.error('Error autocomplete:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // API Route for Visual Food Scanner
  app.post('/api/analyze-food-image', async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64) return res.status(400).json({ error: 'Image is required' });

      const aiClient = getAI();
      const base64Data = imageBase64.split(',')[1] || imageBase64;
      let mimeType = 'image/jpeg';
      if (imageBase64.includes(';base64,')) { mimeType = imageBase64.split(';')[0].split(':')[1]; }

      const prompt = `Analyse cette photo de nourriture ou ce scan de produit. 
Identifie l'aliment principal ou le plat. 
Estime ses valeurs nutritionnelles (kcal, protéines, glucides, lipides) pour 100g ou pour la portion visible.
Renvoie UNIQUEMENT un objet JSON (pas de tableau) avec ces clés : "name", "kcal", "protein", "carbs", "fat", "unit".`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [{ role: 'user', parts: [{ inlineData: { data: base64Data, mimeType } }, { text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });

      let jsonStr = response.text || '{}';
      const food = JSON.parse(jsonStr.replace(/```json/g, '').replace(/```/g, '').trim());
      res.json({ food });
    } catch (error: any) {
      console.error('Error analyzing image:', error);
      res.status(500).json({ error: error.message });
    }
  });
"""

if old_audio_route in content:
    content = content.replace(old_audio_route, new_routes)
    with open('server.ts', 'w') as f:
        f.write(content)
    print("Routes updated successfully")
else:
    print("Could not find the old route block.")
