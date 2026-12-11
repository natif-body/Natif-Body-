const fs = require('fs');
let code = fs.readFileSync('src/pages/Parametres.tsx', 'utf8');

// Add Lock import if not present
if (!code.includes('Lock,')) {
    code = code.replace(/Info\n\}\s*from\s*'lucide-react';/, 'Info,\n  Lock\n} from \'lucide-react\';');
    // Fallback if formatting is different
    code = code.replace(/Info\} from 'lucide-react';/, 'Info, Lock} from \'lucide-react\';');
}

// Cibles Nutritionnelles
code = code.replace(
  /Cibles Nutritionnelles\s*<\/h3>/g, 
  `Cibles Nutritionnelles
                  {userSettings.locks?.nutritionalTargets && <Lock className="w-4 h-4 text-zinc-500 ml-2" />}
                </h3>`
);

// Modes de vie & Besoins
code = code.replace(
  /Modes de vie & Besoins\s*<\/h3>/g, 
  `Modes de vie & Besoins
              {userSettings.locks?.lifestyle && <Lock className="w-4 h-4 text-zinc-500 ml-2" />}
            </h3>`
);

// Préférences Alimentaires
code = code.replace(
  /Préférences Alimentaires\s*<\/h3>/g, 
  `Préférences Alimentaires
              {userSettings.locks?.foodPreferences && <Lock className="w-4 h-4 text-zinc-500 ml-2" />}
            </h3>`
);

fs.writeFileSync('src/pages/Parametres.tsx', code);
console.log("Patched icons");
