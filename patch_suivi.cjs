const fs = require('fs');
let code = fs.readFileSync('src/pages/Suivi.tsx', 'utf8');

code = code.replace(
  "const { tracking, addTracking, settings } = useAppContext();",
  "const { currentUser, tracking, addTracking, settings } = useAppContext();"
);

code = code.replace(
  "const existingTrack = tracking.find(t => t.date === date);",
  "const existingTrack = tracking.find(t => t.date === date && t.clientId === currentUser.id);"
);

code = code.replace(
  "    date,\n    isTraining: false,",
  "    clientId: currentUser.id,\n    date,\n    isTraining: false,"
);

code = code.replace(
  "const track = tracking.find(t => t.date === date);",
  "const track = tracking.find(t => t.date === date && t.clientId === currentUser.id);"
);

code = code.replace(
  "        date,\n        isTraining: false,",
  "        clientId: currentUser.id,\n        date,\n        isTraining: false,"
);

fs.writeFileSync('src/pages/Suivi.tsx', code);
