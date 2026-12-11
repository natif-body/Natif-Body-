const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

code = code.replace(/settings\.intolerances/g, 'settings.dislikedFoods');

fs.writeFileSync('src/components/DietGenerator.tsx', code);
console.log('Patched DietGenerator for dislikedFoods');
