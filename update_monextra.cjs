const fs = require('fs');
let code = fs.readFileSync('src/pages/MonExtra.tsx', 'utf8');
code = code.replace("const mealsList = [", `const mealsConfig = {
    matin: [
      { key: 'wheyG', label: 'Whey isolate Nutripure', unit: 'g' },
      { key: 'avoineG', label: "Flocons d'avoine", unit: 'g' },
      { key: 'fruitsRougesG', label: 'Fruits rouges', unit: 'g' },
      { key: 'bjorgMl', label: 'Bjorg amande-noisette', unit: 'ml' }
    ],
    midi: [
      { key: 'bananeG', label: 'Banane', unit: 'g' },
      { key: 'painSeigleG', label: 'Pain complet seigle', unit: 'g' },
      { key: 'beurreCacahuetesG', label: 'Beurre de cacahuètes', unit: 'g' }
    ],
    soir: [
      { key: 'skyrG', label: 'Skyr 0%', unit: 'g' },
      { key: 'soupeMl', label: 'Soupe légumes', unit: 'ml' },
      { key: 'huileOliveG', label: "Huile d'olive", unit: 'g' }
    ]
  };
  const [partialMeals, setPartialMeals] = useState<Record<string, number>>({});
  const mealsList = [`);
fs.writeFileSync('src/pages/MonExtra.tsx', code);
