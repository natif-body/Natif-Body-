const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

const regex = /              <\/div>\s+<div className="text-xs text-zinc-500">\{f\.kcal\} kcal \| \{f\.protein\}P \| \{f\.carbs\}G \| \{f\.fat\}L<\/div>\s+<\/label>\s+\}\)\}\s+<\/div>/;

if(regex.test(code)) {
    code = code.replace(regex, '              </div>');
    fs.writeFileSync('src/pages/SignupWizard.tsx', code);
    console.log("Matched and replaced");
} else {
    console.log("Not matched");
}
