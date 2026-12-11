const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

// Add import
code = code.replace(/import { AlertTriangle, /g, "import { AlertTriangle, "); // Just to check
if (!code.includes('isFoodExcluded')) {
    code = code.replace(/import { v4 as uuidv4 } from 'uuid';/, "import { v4 as uuidv4 } from 'uuid';\nimport { isFoodExcluded } from '../lib/exclusions';");
}

// Update selectAllAliments
const selectAllAlimentsRegex = /const selectAllAliments = \(\) => \{\s+const alimentsToKeep = selectedFoods.filter\(id => \{\s+const f = foods.find\(food => food.id === id\);\s+return f \? f.family === 'Compléments' : false;\s+\}\);\s+const allAliments = foods.filter\(f => f.family !== 'Compléments'\).map\(f => f.id\);\s+handleUpdateSettings\(\{ \s+allowedFoodIds: \[\.\.\.alimentsToKeep, \.\.\.allAliments\]\s+\}\);\s+\};/;
const newSelectAllAliments = `const selectAllAliments = () => {
    const alimentsToKeep = selectedFoods.filter(id => {
      const f = foods.find(food => food.id === id);
      return f ? f.family === 'Compléments' : false;
    });
    const allAliments = foods.filter(f => f.family !== 'Compléments' && !isFoodExcluded(f, clientSettings.dietaryExclusions || []).excluded).map(f => f.id);
    handleUpdateSettings({ 
      allowedFoodIds: [...alimentsToKeep, ...allAliments]
    });
  };`;
code = code.replace(selectAllAlimentsRegex, newSelectAllAliments);

// Update Aliments Individuels render loop
const alimentsRenderRegex = /\{filteredFoodsForDiet\.filter\(f => f\.family !== 'Compléments'\)\.map\(f => \([\s\S]*?\}\)\}/;
const newAlimentsRender = `{filteredFoodsForDiet.filter(f => f.family !== 'Compléments').map(f => {
              const { excluded, reason } = isFoodExcluded(f, clientSettings.dietaryExclusions || []);
              const isDisliked = clientSettings.dislikedFoods?.includes(f.id);
              const isDisabled = excluded;
              return (
              <label key={f.id} className={\`flex items-center p-3 border-b border-zinc-800/50 \${isDisabled ? 'opacity-50 cursor-not-allowed bg-zinc-950' : 'hover:bg-zinc-900 cursor-pointer'}\`}>
                <input 
                  type="checkbox" 
                  disabled={isDisabled}
                  checked={isDisabled ? false : selectedFoods.includes(f.id)}
                  onChange={() => { if (!isDisabled) toggleFood(f.id); }}
                  className="mr-3 w-4 h-4 rounded border-zinc-700 text-emerald-600 focus:ring-emerald-600 bg-zinc-900 disabled:opacity-50"
                />
                <div className="flex-1">
                  <div className="flex items-center">
                    <span className="text-sm font-medium text-zinc-200">{f.name}</span>
                    {(isDisabled || isDisliked) && (
                      <span className={\`ml-2 flex items-center text-xs font-bold \${isDisabled ? 'text-red-500' : 'text-orange-500'}\`} title={isDisabled ? reason : 'Non apprécié'}>
                        <AlertTriangle className="w-3 h-3 mr-1" /> {isDisabled ? reason : 'Éviter'}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500">{f.kcal} kcal | {f.protein}g P | {f.carbs}g G | {f.fat}g L</div>
                </div>
              </label>
            )
            })}`;
code = code.replace(alimentsRenderRegex, newAlimentsRender);

fs.writeFileSync('src/components/DietGenerator.tsx', code);
