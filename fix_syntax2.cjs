const fs = require('fs');
let content = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');
content = content.replace(/iv>\s*\)}\s*\{activeTab === 'historique'/g, `\n          {activeTab === 'historique'`);
fs.writeFileSync('src/pages/coach/ClientProfile.tsx', content);
