const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

code = code.replace(
  /s\.name === 'Whey isolate' \? \{ \.\.\.s, name: 'Whey isolate Nutripure' \} : s/,
  `s.name === 'Whey isolate' || s.name === 'Whey isolate Nutripure' ? { ...s, name: 'Whey isolate Nutripure', dose: s.dose === 'Variable' ? '30g' : s.dose, kcal: 112, protein: 28.2, carbs: 0.4, fat: 0.1 } : s`
);

fs.writeFileSync('src/store/AppContext.tsx', code);
console.log('Patched AppContext to add macros to existing whey supplement');
