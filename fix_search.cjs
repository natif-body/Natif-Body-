const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const filterRegex = /const s = search\.toLowerCase\(\)\.normalize\("NFD"\)\.replace\(\/\[\\u0300-\\u036f\]\/g, ""\);\s*const name = \(f\.name \|\| ''\)\.toLowerCase\(\)\.normalize\("NFD"\)\.replace\(\/\[\\u0300-\\u036f\]\/g, ""\);\s*const brand = \(f\.brand \|\| ''\)\.toLowerCase\(\);\s*if \(!name\.includes\(s\) && !brand\.includes\(s\) && !\(f\.shop \|\| ''\)\.toLowerCase\(\)\.includes\(s\)\) return false;/s;

const newFilter = `const s = search.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").trim();
        const sWords = s.split(/\\s+/);
        const name = (f.name || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const searchName = (f.searchName || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const brand = (f.brand || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const shop = (f.shop || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const combined = \`\${name} \${searchName} \${brand} \${shop}\`;
        
        for (const w of sWords) {
          if (!combined.includes(w)) return false;
        }`;

code = code.replace(filterRegex, newFilter);

fs.writeFileSync('src/components/DietGenerator.tsx', code);
