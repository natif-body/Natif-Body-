const fs = require('fs');
let code = fs.readFileSync('src/lib/calculations.ts', 'utf8');

code = code.replace(/f\.family === 'Protéines'/g, "f.dominantMacro?.includes('Protéines')");
code = code.replace(/meals\.push\(\{ name: 'Midi', items: \[\], pmms: \[\] \}\);/g, "meals.push({ name: 'Midi', items: [], pmms: [] as {id: string, quantity: number}[] });");
code = code.replace(/meals\.push\(\{ name: 'Matin', items: \[\], pmms: \[\] \}\);/g, "meals.push({ name: 'Matin', items: [], pmms: [] as {id: string, quantity: number}[] });");
code = code.replace(/meals\.push\(\{ name: \`Collation \\\$\\{i \+ 1\\}\`, items: \[\], pmms: \[\] \}\);/g, "meals.push({ name: \`Collation \${i + 1}\`, items: [], pmms: [] as {id: string, quantity: number}[] });");
code = code.replace(/meals\.push\(\{ name: 'Soir', items: \[\], pmms: \[\] \}\);/g, "meals.push({ name: 'Soir', items: [], pmms: [] as {id: string, quantity: number}[] });");
code = code.replace(/meals\.push\(\{ name: 'Dîner 2', items: \[\], pmms: \[\] \}\);/g, "meals.push({ name: 'Dîner 2', items: [], pmms: [] as {id: string, quantity: number}[] });");

// Make sure `meals` typing is correct
code = code.replace(/const meals = \[\];/g, "const meals: { name: string; items: {foodId: string, quantity: number}[]; pmms: {id: string, quantity: number}[] }[] = [];");

fs.writeFileSync('src/lib/calculations.ts', code);
