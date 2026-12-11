const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const regex = /Objectif : \{client\.objective \|\| 'Non défini'\} \{client\.objectiveDetails \? \`\(\\\$\{client\.objectiveDetails\}\)\` : ''\}/;

const newText = `Objectif : {client.objective === 'sèche' ? 'Sèche' : (client.objective === 'prise_de_masse' ? 'Prise de masse' : (client.objective === 'maintien' ? 'Maintien' : 'Non défini'))} {client.objectiveDetails ? \`(\${client.objectiveDetails})\` : ''}`;

code = code.replace(regex, newText);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
