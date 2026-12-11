const fs = require('fs');

let layoutCode = fs.readFileSync('src/components/Layout.tsx', 'utf8');

// Insert Nutrition after Plan du jour
if (layoutCode.includes("{ id: 'plan', icon: Calendar, label: 'Plan du jour' }") && !layoutCode.includes("'nutrition'")) {
  layoutCode = layoutCode.replace(
    "{ id: 'plan', icon: Calendar, label: 'Plan du jour' },",
    "{ id: 'plan', icon: Calendar, label: 'Plan du jour' },\n    { id: 'nutrition', icon: Utensils, label: 'Nutrition / Générateur' },"
  );
  fs.writeFileSync('src/components/Layout.tsx', layoutCode);
  console.log("Layout patched.");
} else {
  console.log("Layout already contains nutrition or plan not found.");
}

let appCode = fs.readFileSync('src/App.tsx', 'utf8');
if (!appCode.includes("import { DietGenerator }")) {
  appCode = appCode.replace("import { Parametres } from './pages/Parametres';", "import { Parametres } from './pages/Parametres';\nimport { DietGenerator } from './components/DietGenerator';");
}
if (!appCode.includes("case 'nutrition': return <DietGenerator")) {
  appCode = appCode.replace("case 'settings': return <Parametres />;", "case 'nutrition': return <DietGenerator client={currentUser} />;\n      case 'settings': return <Parametres />;\n");
  fs.writeFileSync('src/App.tsx', appCode);
  console.log("App patched.");
} else {
  console.log("App already contains nutrition case.");
}

