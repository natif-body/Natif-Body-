const fs = require('fs');
let code = fs.readFileSync('src/components/ClientQuickActions.tsx', 'utf8');

code = code.replace(/const note = \\`Check-in de la semaine: Poids \\\$\{checkInState.weight\}kg, Taille \\\$\{checkInState.waist\}cm, Adhérence \\\$\{checkInState.adherence\}%, Notes: \\\$\{checkInState.notes\}\\`;/, "const note = `Check-in de la semaine: Poids ${checkInState.weight}kg, Taille ${checkInState.waist}cm, Adhérence ${checkInState.adherence}%, Notes: ${checkInState.notes}`;");

fs.writeFileSync('src/components/ClientQuickActions.tsx', code);
