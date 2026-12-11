const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const estimateActivityCode = `
  app.post('/api/estimate-activity', async (req, res) => {
    try {
      const { text, weight, age, gender, duration, intensity, activityType } = req.body;
      const aiClient = getAI();
      const prompt = \`Tu es un expert en physiologie du sport. Ton rôle est d'estimer la dépense calorique d'une activité physique en te basant sur les principes métaboliques (MET).

Profil utilisateur :
- Poids : \${weight} kg
- Âge : \${age}
- Sexe : \${gender}

Activité décrite par l'utilisateur : "\${text}"
Informations complémentaires : 
- Durée : \${duration ? duration + ' minutes' : 'Non précisée'}
- Intensité : \${intensity ? intensity : 'Non précisée'}
- Type : \${activityType ? activityType : 'Non précisé'}

Consignes strictes :
1. Identifie l'activité principale.
2. Estime la durée en minutes si elle est dans la description, sinon utilise la durée fournie ou demande des précisions si c'est impossible.
3. Détermine l'intensité (Légère, Modérée, Intense).
4. Estime les calories brûlées (uniquement les calories actives liées à l'effort, ne compte pas le métabolisme de repos).
5. Retourne un format JSON valide avec la structure suivante et RIEN D'AUTRE.

Structure JSON attendue :
{
  "activityType": "string",
  "duration": number, // en minutes
  "intensity": "Légère" | "Modérée" | "Intense",
  "kcal": number, // valeur estimée (entière)
  "confidence": "fiable" | "approximative" | "à préciser",
  "range": "string" // par exemple "200 - 250 kcal"
}\`;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });
      
      const responseText = response.text || '';
      try {
        const data = JSON.parse(responseText);
        res.json(data);
      } catch (err) {
        res.status(500).json({ error: "L'IA a retourné un format invalide." });
      }
    } catch (error) {
      console.error('Activity estimation error:', error);
      res.status(500).json({ error: 'Erreur lors de l\\'estimation de l\\'activité.' });
    }
  });
`;

code = code.replace("app.post('/api/recalculate-plan', async (req, res) => {", estimateActivityCode + "\n  app.post('/api/recalculate-plan', async (req, res) => {");

// Now update recalculate-plan to handle activities
code = code.replace(
  "const { targetKcal, targetP, targetC, targetF, eatenKcal, eatenP, eatenC, eatenF, extraKcal, extraP, extraC, extraF, basePlanStr, availableFoodsStr } = req.body;",
  "const { targetKcal, targetP, targetC, targetF, eatenKcal, eatenP, eatenC, eatenF, extraKcal, extraP, extraC, extraF, activityKcal, basePlanStr, availableFoodsStr } = req.body;\n      const actKcal = activityKcal || 0;"
);

code = code.replace(
  "Extra consommé : ${extraKcal} kcal (${extraP}g P, ${extraC}g G, ${extraF}g L)",
  "Extra consommé : ${extraKcal} kcal (${extraP}g P, ${extraC}g G, ${extraF}g L)\nActivité ajoutée (calories à réintégrer) : ${actKcal} kcal"
);

code = code.replace(
  "Reste à consommer : ${targetKcal - eatenKcal - extraKcal} kcal",
  "Reste à consommer (objectif + activité - repas - extra) : ${targetKcal + actKcal - eatenKcal - extraKcal} kcal"
);

fs.writeFileSync('server.ts', code);
