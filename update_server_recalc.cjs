const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');
const endpoint = `
  app.post('/api/recalculate-plan', async (req, res) => {
    try {
      const { targetKcal, targetP, targetC, targetF, eatenKcal, eatenP, eatenC, eatenF, extraKcal, extraP, extraC, extraF, basePlanStr, availableFoodsStr } = req.body;
      
      const aiClient = getAI();
      const prompt = \`Tu es un nutritionniste expert. L'utilisateur a consommé un écart ("extra") et certains de ses repas. Tu dois rééquilibrer le reste de sa journée.
Objectifs journaliers : \${targetKcal} kcal (\${targetP}g P, \${targetC}g G, \${targetF}g L)
Déjà consommé (repas) : \${eatenKcal} kcal (\${eatenP}g P, \${eatenC}g G, \${eatenF}g L)
Extra consommé : \${extraKcal} kcal (\${extraP}g P, \${extraC}g G, \${extraF}g L)

Reste à consommer : \${targetKcal - eatenKcal - extraKcal} kcal (\${targetP - eatenP - extraP}g P, \${targetC - eatenC - extraC}g G, \${targetF - eatenF - extraF}g L)

Voici la structure de son plan habituel :
\${basePlanStr}

Et voici les aliments autorisés :
\${availableFoodsStr}

Ajuste les quantités (en g ou ml) des aliments de son plan habituel (qui n'ont pas encore été consommés) pour atteindre le plus précisément possible le Reste à consommer, sans jamais descendre sous 0. Privilégie les protéines et légumes, et limite glucides/lipides si l'extra en était très riche. Ne modifie pas les aliments déjà consommés (mets-les à la quantité déjà consommée).
Si l'extra était trop gros, il est possible que le reste à consommer soit négatif. Dans ce cas, propose des quantités minimales de sécurité (ex: 1 portion de protéines maigres et légumes), ne met pas tout à zéro.

Renvoie UNIQUEMENT un JSON contenant les clés du plan ajusté. Exemple :
{
  "wheyG": 30,
  "avoineG": 0,
  "fruitsRougesG": 100,
  "bananeG": 0,
  "painSeigleG": 0,
  "beurreCacahuetesG": 0,
  "skyrG": 100,
  "soupeMl": 250,
  "huileOliveG": 5
}
Aucun autre texte ni markdown.\`;
      
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });
      let jsonStr = response.text || '{}';
      jsonStr = jsonStr.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      const results = JSON.parse(jsonStr);
      res.json(results);
    } catch (error: any) {
      console.error('Error recalculating plan:', error);
      res.status(500).json({ error: error.message || 'Failed to recalculate plan.' });
    }
  });
`;
code = code.replace('// Vite middleware for development', endpoint + '\n  // Vite middleware for development');
fs.writeFileSync('server.ts', code);
