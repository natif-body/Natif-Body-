const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

const handleNextBlock = `
  const handleNext = () => {
    if (step === 2) {
      // Transitioning from 2 to 3, uncheck excluded and disliked foods
      const newSelected = selectedFoods.filter(id => {
        if (dislikedFoods.includes(id)) return false;
        const food = foods.find(f => f.id === id);
        if (!food) return false;
        const { excluded } = isFoodExcluded(food, dietaryExclusions);
        if (excluded) return false;
        return true;
      });
      setSelectedFoods(newSelected);
    }
    setStep(step + 1);
  };
`;

code = code.replace(/const \[calculatedSettings, setCalculatedSettings\] = useState<UserSettings \| null>\(null\);/, "const [calculatedSettings, setCalculatedSettings] = useState<UserSettings | null>(null);\n" + handleNextBlock);

code = code.replace(/<button onClick=\{\(\) => setStep\(step \+ 1\)\} className="ml-auto px-4/g, '<button onClick={handleNext} className="ml-auto px-4');

fs.writeFileSync('src/pages/SignupWizard.tsx', code);
