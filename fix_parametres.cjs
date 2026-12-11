const fs = require('fs');
let code = fs.readFileSync('src/pages/Parametres.tsx', 'utf8');

code = code.replace(/const \{ currentUser \} = useAppContext\(\);/g, 'const { currentUser, settings, updateUser } = useAppContext();');

fs.writeFileSync('src/pages/Parametres.tsx', code);
console.log("Fixed");
