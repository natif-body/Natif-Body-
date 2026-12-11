const fs = require('fs');
let code = fs.readFileSync('src/types.ts', 'utf8');

code = code.replace(/objectiveDetails\?: string;/, "objectiveDetails?: string;\n  settings?: UserSettings;");

fs.writeFileSync('src/types.ts', code);
