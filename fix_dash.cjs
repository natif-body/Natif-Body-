const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

code = code.replace(
  /,\s*settings\.baseKcal,[\s\S]*?prepMyMeals,[\s\S]*?settings\s*\);\s*\}/,
  ""
);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
