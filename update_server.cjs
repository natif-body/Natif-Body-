const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');
const extraEndpoint = `
  // API Route for Mon extra
  app.post('/api/estimate-extra', async (req, res) => {
    try {
      const { text, imageBase64 } = req.body;
      if (!text && !imageBase64) {
        return res.status(400).json({ error: 'Text or image is required' });
      }

      const aiClient = getAI();
      const prompt = \`Tu dois analyser cet écart (repas, aliment, dessert, ou boisson hors plan) consommé par l'utilisateur.\${text ? "\\nDescription de l'utilisateur : " + text : ""}\nSi une image est fournie, base-toi dessus pour identifier les aliments et portions. Estime les calories totales et les macronutriments (protéines, glucides, lipides) de cet extra.\nTu dois renvoyer UNIQUEMENT un JSON avec la structure exacte suivante :\n{\n  "itemsIdentified": ["Pizza 4 fromages", "Tiramisu"],\n  "kcal": 1200,\n  "protein": 48,\n  "carbs": 125,\n  "fat": 54,\n  "confidence": "fiable" // ou "approximative" ou "à préciser"\n}\nNe renvoie aucun autre texte ni markdown.\`;
      
      const contents = [];
      if (imageBase64) {
        const base64Data = imageBase64.split(',')[1] || imageBase64;
        let mimeType = 'image/jpeg';
        if (imageBase64.includes(';base64,')) {
          mimeType = imageBase64.split(';')[0].split(':')[1];
        }
        contents.push({ role: 'user', parts: [{ inlineData: { data: base64Data, mimeType } }, { text: prompt }] });
      } else {
        contents.push({ role: 'user', parts: [{ text: prompt }] });
      }

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.6-flash',
        contents,
        config: { responseMimeType: "application/json" }
      });
      let jsonStr = response.text || '{}';
      jsonStr = jsonStr.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      const results = JSON.parse(jsonStr);
      res.json(results);
    } catch (error: any) {
      console.error('Error estimating extra:', error);
      res.status(500).json({ error: error.message || 'Failed to estimate extra.' });
    }
  });
`;
code = code.replace('// Vite middleware for development', extraEndpoint + '\n  // Vite middleware for development');
fs.writeFileSync('server.ts', code);
