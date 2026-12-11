const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

if (!code.includes('import { getWeeklyWeightHistory }')) {
  code = code.replace(
    "import { getTodayDateString } from '../../lib/utils';",
    "import { getTodayDateString } from '../../lib/utils';\nimport { getWeeklyWeightHistory } from '../../lib/calculations';"
  );
  fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
}
