const fs = require('fs');
let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

const migrationTarget = "supplements: parsed.supplements?.length ? parsed.supplements : defaultSupplements,";
const migrationReplacement = `supplements: (parsed.supplements?.length ? parsed.supplements : defaultSupplements).map((s: Supplement) => 
            s.name === 'Whey isolate' ? { ...s, name: 'Whey isolate Nutripure' } : s
          ),`;

code = code.replace(migrationTarget, migrationReplacement);
fs.writeFileSync('src/store/AppContext.tsx', code);
console.log('Patched AppContext to rename Whey isolate');
