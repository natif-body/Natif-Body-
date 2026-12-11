const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const newRoute = `
  // API Route for Meal Text Analysis
  app.post('/api/estimate-meal-text', async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Text is required' });
      }

      const aiClient = getAI();
      const prompt = \`Lis ce texte dans lequel l'utilisateur décrit le repas libre qu'il va manger (ou qu'il a mangé) : "\${text}".
Estime le nombre total de calories pour ce plat le plus précisément possible.
Puis, tu DOIS détailler l'estimation calorique de TOUS ces éléments, un par un, avant de donner le total.
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion généreuse de restaurant ou maison.
Renvoie UNIQUEMENT un objet JSON valide avec TROIS clés :
- "mealName" (chaîne de caractères) : Un titre court résumant le repas (ex: "Kebab frites sauce blanche").
- "kcal" (nombre entier) : l'estimation calorique totale.
- "transcript" (chaîne de caractères) : Donne le calcul de chaque élément. Exemple : "Voici l'estimation : Kebab (~850 kcal), Frites (~400 kcal), Sauce blanche (~150 kcal). Total : 1400 kcal."
Aucun autre texte, pas de markdown.\`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });

      let jsonStr = response.text || '{"kcal": 0}';
      jsonStr = jsonStr.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      jsonStr = jsonStr.replace(/\\n/g, '\\\\n');

      const results = JSON.parse(jsonStr);
      res.json(results);
    } catch (error: any) {
      console.error('Error analyzing text:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze text.' });
    }
  });
`;

code = code.replace(
  "// API Route for calculating macros",
  newRoute + "\n  // API Route for calculating macros"
);

fs.writeFileSync('server.ts', code);
