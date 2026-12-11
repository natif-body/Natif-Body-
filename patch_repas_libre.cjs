const fs = require('fs');
let code = fs.readFileSync('src/pages/RepasLibre.tsx', 'utf8');

// Imports
code = code.replace(
  "import { Utensils, AlertTriangle, Mic, Square, Loader2 } from 'lucide-react';",
  "import { Utensils, AlertTriangle, Mic, Square, Loader2, Send } from 'lucide-react';\nimport { v4 as uuidv4 } from 'uuid';\nimport { getTrackingByDate } from '../lib/calculations';"
);

// State
code = code.replace(
  "const { settings, foods, prepMyMeals } = useAppContext();",
  "const { settings, foods, prepMyMeals, currentUser, tracking, addTracking, updateTracking, addChangeRequest } = useAppContext();\n  const today = new Date().toISOString().split('T')[0];\n  const [mealName, setMealName] = useState<string>('');\n  const [showDeclarePopup, setShowDeclarePopup] = useState(false);\n  const [declarationNote, setDeclarationNote] = useState('');"
);

// processAudio logic
code = code.replace(
  "      if (data.kcal !== undefined) {",
  `      if (data.mealName) {
        setMealName(data.mealName);
      }
      if (data.kcal !== undefined) {`
);

code = code.replace(
  "        setTimeout(() => setTranscript(null), 15000);\n      }",
  `        setTimeout(() => setTranscript(null), 15000);
      }
      if (data.kcal !== undefined || data.mealName) {
        setShowDeclarePopup(true);
      }`
);

// Add declaration handler
const handlerCode = `
  const handleDeclareMeal = () => {
    if (!mealName.trim() && !estimatedKcal) return;

    let desc = \`\${estimatedKcal ? estimatedKcal + ' kcal estimées.' : ''} \${declarationNote ? 'Note: ' + declarationNote : ''}\`.trim();

    const trackingToday = getTrackingByDate(currentUser.id, today, tracking) || { id: uuidv4(), clientId: currentUser.id, date: today };
    const newTracking = { ...trackingToday };
    const fm = newTracking.freeMeals || [];
    fm.push({ mealName: mealName || 'Repas libre', description: desc });
    newTracking.freeMeals = fm;

    if (!getTrackingByDate(currentUser.id, today, tracking)) {
      addTracking(newTracking);
    } else {
      updateTracking(currentUser.id, today, newTracking);
    }

    addChangeRequest({
      id: uuidv4(),
      clientId: currentUser.id,
      clientName: currentUser.name,
      date: today,
      field: 'Écart alimentaire',
      requestMessage: \`\${mealName || 'Repas libre'} \${desc ? '- ' + desc : ''}\`,
      status: 'pending'
    });

    setShowDeclarePopup(false);
    setDeclarationNote('');
  };
`;

code = code.replace(
  "const startRecording",
  handlerCode + "\n  const startRecording"
);

fs.writeFileSync('src/pages/RepasLibre.tsx', code);
