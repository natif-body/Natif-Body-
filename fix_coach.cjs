const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/CoachDashboard.tsx', 'utf8');

const regex = /  \);\s*\};\s*<\/div>[\s\S]*?\};\s*$/;
code = code.replace(regex, "");

fs.writeFileSync('src/pages/coach/CoachDashboard.tsx', code);
