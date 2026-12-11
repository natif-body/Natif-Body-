const fs = require('fs');
let ctx = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

if (!ctx.includes('addCheckIn: (checkIn: CheckIn) => void;')) {
  ctx = ctx.replace(
    "deleteBloodTest: (id: string) => void;",
    "deleteBloodTest: (id: string) => void;\n  addCheckIn: (checkIn: CheckIn) => void;"
  );
}

if (!ctx.includes('const addCheckIn')) {
  ctx = ctx.replace(
    "const addChangeRequest = (req: ChangeRequest) => {",
    "const addCheckIn = (checkIn: CheckIn) => {\n    setState(prev => ({\n      ...prev,\n      checkIns: [...prev.checkIns, checkIn].sort((a, b) => b.date.localeCompare(a.date))\n    }));\n  };\n\n  const addChangeRequest = (req: ChangeRequest) => {"
  );
}

if (!ctx.includes('addCheckIn,\n      addChangeRequest,')) {
  ctx = ctx.replace(
    "addChangeRequest,",
    "addCheckIn,\n      addChangeRequest,"
  );
}

fs.writeFileSync('src/store/AppContext.tsx', ctx);
