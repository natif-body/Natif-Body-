const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

code = code.replace(
  "return <div className=\"text-zinc-500 text-sm italic\">Aucun repas configuré.</div>;",
  "return <div className=\"text-zinc-500 text-sm italic\">Aucun repas configuré. Cliquez sur 'Plan du jour' pour le générer automatiquement.</div>;"
);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
