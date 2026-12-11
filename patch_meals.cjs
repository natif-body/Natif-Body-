const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

// Replace "const { foods, prepMyMeals, supplements, addUser } = useAppContext();"
code = code.replace(
  "const { foods, prepMyMeals, supplements, addUser } = useAppContext();",
  "const { foods: allFoods, prepMyMeals, supplements, addUser } = useAppContext();\n  const foods = useMemo(() => allFoods.filter(f => f.foodType !== 'custom'), [allFoods]);"
);

// Replace options for mealsCount
code = code.replace(
  /<option value=\{2\}>2 repas<\/option>/,
  '<option value={1}>1 repas</option>\n                    <option value={2}>2 repas</option>'
);

fs.writeFileSync('src/pages/SignupWizard.tsx', code);
