import express from 'express';
import { GoogleGenAI } from '@google/genai';

// Vérification des jetons Firebase : seules les personnes connectées à l'app peuvent appeler l'IA.
// Vérification via l'API Identity Toolkit (clé web publique du projet), sans dépendance lourde.
const FIREBASE_WEB_API_KEY = 'AIzaSyBgFtKKDaNLy_N3hHPA5jtEyx2cB8DZock';
async function verifyFirebaseToken(idToken: string): Promise<boolean> {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_WEB_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });
  if (!r.ok) return false;
  const data: any = await r.json().catch(() => ({}));
  return Array.isArray(data.users) && data.users.length > 0;
}

let ai: GoogleGenAI | null = null;

// Modèles essayés dans l'ordre : si l'un est retiré ou indisponible, on passe au suivant.
const GEMINI_MODELS = [process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest'].filter(Boolean) as string[];

async function generateWithFallback(client: GoogleGenAI, params: any) {
  let lastError: any;
  for (const model of GEMINI_MODELS) {
    try {
      return await client.models.generateContent({ ...params, model });
    } catch (err: any) {
      lastError = err;
      const msg = String(err?.message || err);
      // On ne change de modèle que si le modèle lui-même pose problème
      if (!/NOT_FOUND|404|no longer available|not supported|UNAVAILABLE|503|overloaded/i.test(msg)) throw err;
      console.warn(`[gemini] ${model} indisponible, essai du suivant`);
    }
  }
  throw lastError;
}

function getAI() {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    ai = new GoogleGenAI({ apiKey: key });
  }
  return ai;
}

/** Application Express avec toutes les routes IA (/api/...). Utilisée en local (server.ts) et sur Vercel (api/index.ts). */
export function createApiApp() {
  const app = express();
  app.use(express.json({ limit: '50mb' }));

  app.use('/api', async (req, res, next) => {
    if (req.path === '/health') return next();
    if (process.env.NODE_ENV !== 'production' && process.env.REQUIRE_AUTH !== 'true') return next();
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Connexion requise.' });
    try {
      if (!(await verifyFirebaseToken(token))) throw new Error('invalid');
      next();
    } catch {
      res.status(401).json({ error: 'Session expirée, reconnecte-toi.' });
    }
  });

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  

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
Renvoie UNIQUEMENT un tableau JSON contenant des objets avec ces clés : "name", "kcal", "protein", "carbs", "fat", "unit", "family", "dominantMacro", "conservation", "family" (ex: Viandes blanches, Légumes, etc), "dominantMacro" (Protéines, Glucides, Lipides, Mixte, Aucune), "conservation" (Frais, Sec, Surgelé, Conserve).`;

      const response = await generateWithFallback(aiClient, {
        model: 'gemini-2.5-flash',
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
Renvoie UNIQUEMENT un tableau JSON avec les clés: "name", "kcal", "protein", "carbs", "fat", "unit", "family", "dominantMacro", "conservation" (utilise "100g" par défaut).`;

      const response = await generateWithFallback(aiClient, {
        model: 'gemini-2.5-flash',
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
Renvoie UNIQUEMENT un objet JSON (pas de tableau) avec ces clés : "name", "kcal", "protein", "carbs", "fat", "unit", "family", "dominantMacro", "conservation".`;

      const response = await generateWithFallback(aiClient, {
        model: 'gemini-2.5-flash',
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



  // API Route for Blood Test Analysis
  app.post('/api/analyze-blood-test', async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: 'Image is required' });
      }

      const aiClient = getAI();

      // The imageBase64 typically includes "data:image/jpeg;base64,...", so we need to strip the prefix
      const base64Data = imageBase64.split(',')[1] || imageBase64;
      let mimeType = 'image/jpeg';
      if (imageBase64.includes(';base64,')) {
        mimeType = imageBase64.split(';')[0].split(':')[1];
      }

      const prompt = `Analyse ce compte-rendu d'analyse de sang. 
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
}`;

      const response = await generateWithFallback(aiClient, {
        model: 'gemini-2.5-flash',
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
      // In case the model returns markdown code blocks, strip them
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const results = JSON.parse(jsonStr);
      
      res.json({ results });
    } catch (error: any) {
      console.error('Error analyzing blood test:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze blood test.' });
    }
  });


  // API Route for Meal Audio Analysis
  // API Route for Meal Text Analysis
  app.post('/api/estimate-meal-text', async (req, res) => {
    try {
      const { text } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Text is required' });
      }

      const aiClient = getAI();
      const prompt = `Lis ce texte dans lequel l'utilisateur décrit le repas libre qu'il va manger (ou qu'il a mangé) : "${text}".
Estime le nombre total de calories pour ce plat le plus précisément possible.
Puis, tu DOIS détailler l'estimation calorique de TOUS ces éléments, un par un, avant de donner le total.
Sois réaliste, si les quantités ne sont pas précisées, utilise une portion généreuse de restaurant ou maison.
Renvoie UNIQUEMENT un objet JSON valide avec TROIS clés :
- "mealName" (chaîne de caractères) : Un titre court résumant le repas (ex: "Kebab frites sauce blanche").
- "kcal" (nombre entier) : l'estimation calorique totale.
- "transcript" (chaîne de caractères) : Donne le calcul de chaque élément. Exemple : "Voici l'estimation : Kebab (~850 kcal), Frites (~400 kcal), Sauce blanche (~150 kcal). Total : 1400 kcal."
Aucun autre texte, pas de markdown.`;

      const response = await generateWithFallback(aiClient, {
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });

      let jsonStr = response.text || '{"kcal": 0}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      
      let results;
      try {
        results = JSON.parse(jsonStr);
      } catch (e) {
        // Fallback for unescaped newlines in transcript
        const escaped = jsonStr.replace(/\n/g, ' ').replace(/\r/g, '');
        results = JSON.parse(escaped);
      }
      res.json(results);
    } catch (error: any) {
      console.error('Error analyzing text:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze text.' });
    }
  });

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

Calcule de manière réaliste et professionnelle la cible calorique quotidienne (kcal), et les cibles en protéines (g), glucides (g) et lipides (g) pour cet utilisateur.
Respecte la répartition classique et professionnelle :
- Protéines : environ 2g à 2.2g par kg de poids de corps.
- Lipides : environ 1g par kg de poids de corps (ou ~25-30% des calories).
- Glucides : le reste des calories pour atteindre la cible calorique (sachant que 1g Protéine = 4kcal, 1g Lipide = 9kcal, 1g Glucide = 4kcal).

Renvoie UNIQUEMENT un objet JSON valide avec :
- "baseKcal" (nombre entier)
- "proteinTarget" (nombre entier)
- "carbsTarget" (nombre entier)
- "fatsTarget" (nombre entier)
Aucun texte supplémentaire, pas de markdown.`;

      const response = await generateWithFallback(aiClient, {
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });

      let jsonStr = response.text || '{"baseKcal": 2000, "proteinTarget": 150, "carbsTarget": 200, "fatsTarget": 65}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const results = JSON.parse(jsonStr);
      
      res.json(results);
    } catch (error: any) {
      console.error('Error calculating macros:', error);
      res.status(500).json({ error: error.message || 'Failed to calculate macros.' });
    }
  });

  
  // API Route for Mon extra
  app.post('/api/estimate-extra', async (req, res) => {
    try {
      const { text, imageBase64 } = req.body;
      if (!text && !imageBase64) {
        return res.status(400).json({ error: 'Text or image is required' });
      }

      const aiClient = getAI();
      const prompt = `Tu dois analyser cet écart (repas, aliment, dessert, ou boisson hors plan) consommé par l'utilisateur.${text ? "\nDescription de l'utilisateur : " + text : ""}
Si une image est fournie, base-toi dessus pour identifier les aliments et portions. Estime les calories totales et les macronutriments (protéines, glucides, lipides) de cet extra.
Tu dois renvoyer UNIQUEMENT un JSON avec la structure exacte suivante :
{
  "itemsIdentified": ["Pizza 4 fromages", "Tiramisu"],
  "kcal": 1200,
  "protein": 48,
  "carbs": 125,
  "fat": 54,
  "confidence": "fiable" // ou "approximative" ou "à préciser"
}
Ne renvoie aucun autre texte ni markdown.`;
      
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

      const response = await generateWithFallback(aiClient, {
        model: 'gemini-2.5-flash',
        contents,
        config: { responseMimeType: "application/json" }
      });
      let jsonStr = response.text || '{}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const results = JSON.parse(jsonStr);
      res.json(results);
    } catch (error: any) {
      console.error('Error estimating extra:', error);
      res.status(500).json({ error: error.message || 'Failed to estimate extra.' });
    }
  });

  
  
  app.post('/api/estimate-activity', async (req, res) => {
    try {
      const { text, weight, age, gender, duration, intensity, activityType } = req.body;
      const aiClient = getAI();
      const prompt = `Tu es un expert en physiologie du sport. Ton rôle est d'estimer la dépense calorique d'une activité physique en te basant sur les principes métaboliques (MET).

Profil utilisateur :
- Poids : ${weight} kg
- Âge : ${age}
- Sexe : ${gender}

Activité décrite par l'utilisateur : "${text}"
Informations complémentaires : 
- Durée : ${duration ? duration + ' minutes' : 'Non précisée'}
- Intensité : ${intensity ? intensity : 'Non précisée'}
- Type : ${activityType ? activityType : 'Non précisé'}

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
}`;

      const response = await generateWithFallback(aiClient, {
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
      res.status(500).json({ error: 'Erreur lors de l\'estimation de l\'activité.' });
    }
  });

  app.post('/api/recalculate-plan', async (req, res) => {
    try {
      const { targetKcal, targetP, targetC, targetF, eatenKcal, eatenP, eatenC, eatenF, extraKcal, extraP, extraC, extraF, activityKcal, basePlanStr, availableFoodsStr } = req.body;
      const actKcal = activityKcal || 0;
      
      const aiClient = getAI();
      const prompt = `Tu es un nutritionniste expert. L'utilisateur a consommé un écart ("extra") et certains de ses repas. Tu dois rééquilibrer le reste de sa journée.
Objectifs journaliers : ${targetKcal} kcal (${targetP}g P, ${targetC}g G, ${targetF}g L)
Déjà consommé (repas) : ${eatenKcal} kcal (${eatenP}g P, ${eatenC}g G, ${eatenF}g L)
Extra consommé : ${extraKcal} kcal (${extraP}g P, ${extraC}g G, ${extraF}g L)
Activité ajoutée (calories à réintégrer) : ${actKcal} kcal

Reste à consommer (objectif + activité - repas - extra) : ${targetKcal + actKcal - eatenKcal - extraKcal} kcal (${targetP - eatenP - extraP}g P, ${targetC - eatenC - extraC}g G, ${targetF - eatenF - extraF}g L)

Voici la structure de son plan habituel :
${basePlanStr}

Et voici les aliments autorisés :
${availableFoodsStr}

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
Aucun autre texte ni markdown.`;
      
      const response = await generateWithFallback(aiClient, {
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: "application/json" }
      });
      let jsonStr = response.text || '{}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const results = JSON.parse(jsonStr);
      res.json(results);
    } catch (error: any) {
      console.error('Error recalculating plan:', error);
      res.status(500).json({ error: error.message || 'Failed to recalculate plan.' });
    }
  });


  // Proposition de programme sportif : utilise TOUT le bilan de forme et le questionnaire Natif Training
  app.post('/api/suggest-sport-program', async (req, res) => {
    try {
      const { bilan, questionnaire, programs, member } = req.body || {};
      if (!questionnaire && !bilan) return res.status(400).json({ error: 'Bilan ou questionnaire requis' });
      const prompt = `Tu es le coach référent d'un club de sport premium d'accompagnement personnalisé (Natif Body).
À partir du bilan de forme et du questionnaire de l'adhérent, propose comment construire son programme.
Utilise CHAQUE information fournie (objectifs, ressentis, condition physique, contraintes et douleurs, disponibilités, jours choisis,
approche de séance choisie, expérience, connaissance des appareils, aisance en salle, niveau de suivi attendu, sport préparé,
cours collectifs, programme domicile/extérieur, exercices refusés, priorités santé) et explique comment elle est prise en compte.
Choisis le programme existant le plus adapté dans la liste (par son id), ou "aucun" si aucun ne convient.
Ne pose aucun diagnostic médical ; en cas de douleur, recommande la prudence et l'adaptation.

Adhérent : ${JSON.stringify(member || {})}
Bilan de forme : ${JSON.stringify(bilan || {})}
Questionnaire Natif Training : ${JSON.stringify(questionnaire || {})}
Programmes disponibles : ${JSON.stringify(programs || [])}

Réponds UNIQUEMENT en JSON, en français, avec cette structure :
{
  "programId": "id du programme ou aucun",
  "pourquoi": "2-3 phrases",
  "frequence": "ex : 3 séances par semaine",
  "jours": "répartition conseillée sur ses jours",
  "structureSeance": "déroulé type d'une séance",
  "cardio": "place du cardio",
  "mobilite": "place de la mobilité",
  "coursCollectifs": "cours conseillés ou vide",
  "domicileExterieur": "contenu du programme complémentaire ou vide",
  "accompagnement": "comment le coach doit le suivre (aisance en salle, niveau de suivi attendu)",
  "vigilance": ["points d'attention : contraintes, exercices à éviter…"],
  "reponsesUtilisees": ["réponse → comment elle est utilisée"]
}`;
      const response = await generateWithFallback(getAI(), {
        contents: prompt,
        config: { responseMimeType: 'application/json' },
      });
      let jsonStr = (response.text || '').trim().replace(/```json/g, '').replace(/```/g, '').trim();
      res.json(JSON.parse(jsonStr));
    } catch (error: any) {
      console.error('Error suggesting sport program:', error);
      res.status(500).json({ error: error.message || 'Proposition impossible.' });
    }
  });

  return app;
}
