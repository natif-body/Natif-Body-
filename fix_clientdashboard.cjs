const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

// Also handle extras safely if it's undefined
code = code.replace(
  'const todayExtras = extras.filter(',
  'const todayExtras = (extras || []).filter('
);

code = code.replace(
  'const todayActivities = activities?.filter',
  'const todayActivities = (activities || []).filter'
);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
