const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

code = code.replace(/<div className="flex items-center justify-between">/, '<div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">');

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
