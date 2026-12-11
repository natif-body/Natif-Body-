const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

code = code.replace(
  "Objectif : {client.objective || 'Non défini'} {client.objectiveDetails ? `(${client.objectiveDetails})` : ''}",
  "Objectif : {client.objective === 'sèche' ? 'Sèche' : (client.objective === 'prise_de_masse' ? 'Prise de masse' : (client.objective === 'maintien' ? 'Maintien' : 'Non défini'))} {client.objectiveDetails ? `(${client.objectiveDetails})` : ''}"
);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
