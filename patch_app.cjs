const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

if (!code.includes('import { MesDepenses }')) {
  code = code.replace(
    "import { MonExtra } from './pages/MonExtra';",
    "import { MonExtra } from './pages/MonExtra';\nimport { MesDepenses } from './pages/MesDepenses';"
  );

  code = code.replace(
    "case 'mon_extra': return <MonExtra />;",
    "case 'mon_extra': return <MonExtra />;\n      case 'mes_depenses': return <MesDepenses />;"
  );

  fs.writeFileSync('src/App.tsx', code);
}
