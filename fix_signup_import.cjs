const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

code = code.replace(
  "import { User, UserSettings, Goal, Food } from '../types';",
  "import { User, UserSettings, Goal, Food } from '../types';\nimport { autoBalancePlan } from '../lib/calculations';"
);

fs.writeFileSync('src/pages/SignupWizard.tsx', code);
