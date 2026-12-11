const fs = require('fs');
let code = fs.readFileSync('src/pages/client/ClientDashboard.tsx', 'utf8');

code = code.replace(
  "import { ClientQuickActions } from '../../components/ClientQuickActions';",
  "import { ClientQuickActions } from '../../components/ClientQuickActions';\nimport { getTodayDateString, getWeekDates } from '../../lib/utils';"
);

code = code.replace(
  "  import { getTodayDateString, getWeekDates } from '../../lib/utils';\n",
  ""
);

fs.writeFileSync('src/pages/client/ClientDashboard.tsx', code);
