const fs = require('fs');
let code = fs.readFileSync('src/pages/Parametres.tsx', 'utf8');

// Lock Cibles Nutritionnelles
let ciblesSection = code.match(/\{\/\* Cibles Nutritionnelles \*\/\}[\s\S]*?(?=\{\/\* Modes de vie)/)[0];
ciblesSection = ciblesSection.replace(/<select\s+value=\{userSettings\.dietIntensity/g, '<select disabled={userSettings.locks?.nutritionalTargets} value={userSettings.dietIntensity');
ciblesSection = ciblesSection.replace(/<input\s+type="number"\s+value=\{userSettings\.baseKcal/g, '<input disabled={userSettings.locks?.nutritionalTargets} type="number" value={userSettings.baseKcal');
ciblesSection = ciblesSection.replace(/<input\s+type="number"\s+value=\{userSettings\.proteinTarget/g, '<input disabled={userSettings.locks?.nutritionalTargets} type="number" value={userSettings.proteinTarget');
ciblesSection = ciblesSection.replace(/<input\s+type="number"\s+value=\{userSettings\.carbsTarget/g, '<input disabled={userSettings.locks?.nutritionalTargets} type="number" value={userSettings.carbsTarget');
ciblesSection = ciblesSection.replace(/<input\s+type="number"\s+value=\{userSettings\.fatsTarget/g, '<input disabled={userSettings.locks?.nutritionalTargets} type="number" value={userSettings.fatsTarget');
// add visual opacity if disabled
ciblesSection = ciblesSection.replace(/className="(.*?)focus:ring-1/g, 'className="$1 disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1');

code = code.replace(/\{\/\* Cibles Nutritionnelles \*\/\}[\s\S]*?(?=\{\/\* Modes de vie)/, ciblesSection);

// Lock Modes de vie
let modesSection = code.match(/\{\/\* Modes de vie & Besoins caloriques \*\/\}[\s\S]*?(?=\{\/\* Préférences Alimentaires)/)[0];
modesSection = modesSection.replace(/<select\s+value=\{userSettings\.mealCount/g, '<select disabled={userSettings.locks?.lifestyle} value={userSettings.mealCount');
modesSection = modesSection.replace(/<select\s+value=\{userSettings\.snackCount/g, '<select disabled={userSettings.locks?.lifestyle} value={userSettings.snackCount');
modesSection = modesSection.replace(/<select\s+value=\{userSettings\.trainingDays/g, '<select disabled={userSettings.locks?.lifestyle} value={userSettings.trainingDays');
modesSection = modesSection.replace(/<select\s+value=\{userSettings\.dietaryRestriction/g, '<select disabled={userSettings.locks?.lifestyle} value={userSettings.dietaryRestriction');
modesSection = modesSection.replace(/className="(.*?)focus:ring-1/g, 'className="$1 disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1');

code = code.replace(/\{\/\* Modes de vie & Besoins caloriques \*\/\}[\s\S]*?(?=\{\/\* Préférences Alimentaires)/, modesSection);

// Lock Préférences Alimentaires
let prefsSection = code.match(/\{\/\* Préférences Alimentaires \*\/\}[\s\S]*?(?=<\/div>\s*<\/div>\s*\);)/)[0];
prefsSection = prefsSection.replace(/<input\s+type="checkbox"\s+checked=\{isChecked\}/g, '<input disabled={userSettings.locks?.foodPreferences} type="checkbox" checked={isChecked}');
prefsSection = prefsSection.replace(/<select\s+value=\{userSettings\.mealPrepPreference/g, '<select disabled={userSettings.locks?.foodPreferences} value={userSettings.mealPrepPreference');
prefsSection = prefsSection.replace(/<select\s+value=\{userSettings\.mealVariety/g, '<select disabled={userSettings.locks?.foodPreferences} value={userSettings.mealVariety');
prefsSection = prefsSection.replace(/className="(.*?)focus:ring-1/g, 'className="$1 disabled:opacity-50 disabled:cursor-not-allowed focus:ring-1');

code = code.replace(/\{\/\* Préférences Alimentaires \*\/\}[\s\S]*?(?=<\/div>\s*<\/div>\s*\);)/, prefsSection);

fs.writeFileSync('src/pages/Parametres.tsx', code);
console.log("Patched locks in Parametres");
