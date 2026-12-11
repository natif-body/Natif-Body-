const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

code = code.replace(
  "const [selectedPmmId, setSelectedPmmId] = useState(prepMyMeals[0]?.id || '');",
  "const [selectedPmmId, setSelectedPmmId] = useState(currentUser.settings?.allowedPmmIds?.length ? (currentUser.settings.allowedPmmIds[0]) : 'sans_pmm');"
);

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);
