const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  /Renvoie UNIQUEMENT un objet JSON valide avec DEUX clés :\n- "kcal" \(nombre entier\) : l'estimation calorique totale\.\n- "transcript"/,
  'Renvoie UNIQUEMENT un objet JSON valide avec TROIS clés :\n- "mealName" (chaîne de caractères) : Un titre court résumant le repas (ex: "Kebab frites sauce blanche").\n- "kcal" (nombre entier) : l\'estimation calorique totale.\n- "transcript"'
);

fs.writeFileSync('server.ts', code);
