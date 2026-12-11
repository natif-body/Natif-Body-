const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const regex = /\{allowedFoods\.map\(id => \{/s;
const replacement = `{(Array.isArray(allowedFoods) ? allowedFoods : []).map(id => {`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/DietGenerator.tsx', code);
