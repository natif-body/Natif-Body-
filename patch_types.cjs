const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

// Update CheckIn type
code = code.replace(
  /waist: number;/,
  'waist?: number;\n  bodyFat?: number;'
);

fs.writeFileSync('src/types.ts', code);
