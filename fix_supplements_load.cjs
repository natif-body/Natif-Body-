const fs = require('fs');

let code = fs.readFileSync('src/store/AppContext.tsx', 'utf8');

const regex = /supplements: \(parsed\.supplements\?\.length \? parsed\.supplements : defaultSupplements\)\.map\(\(s: Supplement\) =>[\s\S]*?\),/;

const newLoadLogic = `supplements: (function() {
            let loaded = parsed.supplements?.length ? parsed.supplements : defaultSupplements;
            
            // Merge newly added default supplements if they don't exist in saved data
            const existingIds = new Set(loaded.map(s => s.id));
            const missingDefaults = defaultSupplements.filter(ds => !existingIds.has(ds.id));
            if (missingDefaults.length > 0) {
              loaded = [...loaded, ...missingDefaults];
            }

            return loaded.map((s: Supplement) => 
              s.name === 'Whey isolate' || s.name === 'Whey isolate Nutripure' ? { ...s, name: 'Whey isolate Nutripure', dose: s.dose === 'Variable' ? '30g' : s.dose, kcal: 112, protein: 28.2, carbs: 0.4, fat: 0.1 } : s
            );
          })(),`;

code = code.replace(regex, newLoadLogic);
fs.writeFileSync('src/store/AppContext.tsx', code);
