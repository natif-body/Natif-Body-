const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

if (!code.includes('autoBalancePlan')) {
  code = code.replace(
    "import { useAppContext } from '../../store/AppContext';",
    "import { useAppContext } from '../../store/AppContext';\nimport { autoBalancePlan } from '../../lib/calculations';"
  );
}

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
