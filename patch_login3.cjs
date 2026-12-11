const fs = require('fs');
let code = fs.readFileSync('src/pages/Login.tsx', 'utf8');

const regex = /users\.find\(u => u\.email === email \|\| u\.name === email\);/;
const replacement = `users.find(u => 
      u.email.toLowerCase() === email.toLowerCase() || 
      u.name.toLowerCase() === email.toLowerCase() ||
      (!email.includes('@') && u.name.toLowerCase().startsWith(email.toLowerCase()))
    );`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/pages/Login.tsx', code);
