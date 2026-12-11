const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

code = code.replace(/const \[dislikedFoods, setDislikedFoods\] = useState<string\[\]>\(\[\]\);/, "const [dislikedFoods, setDislikedFoods] = useState<string[]>([]);\n  const [dietaryExclusions, setDietaryExclusions] = useState<string[]>([]);");

code = code.replace(/favoriteFoods, dislikedFoods,/, "favoriteFoods, dislikedFoods, dietaryExclusions,");

fs.writeFileSync('src/pages/SignupWizard.tsx', code);
