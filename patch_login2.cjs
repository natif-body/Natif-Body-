const fs = require('fs');
let code = fs.readFileSync('src/pages/Login.tsx', 'utf8');

code = code.replace(/setEmail ou Prénom/, "setEmail");

fs.writeFileSync('src/pages/Login.tsx', code);
