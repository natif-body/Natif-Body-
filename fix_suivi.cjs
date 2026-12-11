const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

code = code.replace(/dailyTrackings/g, 'tracking');

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
