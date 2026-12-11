const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

code = code.replace(/<div className="text-xs text-zinc-500">\{f\.kcal\} kcal \| \{f\.protein\}P \| \{f\.carbs\}G \| \{f\.fat\}L<\/div>\s*<\/label>\s*\}\)\}\s*<\/div>/, '');

fs.writeFileSync('src/pages/SignupWizard.tsx', code);
