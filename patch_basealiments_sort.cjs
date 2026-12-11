const fs = require('fs');
let code = fs.readFileSync('src/pages/BaseAliments.tsx', 'utf8');

const regex = /return foods\.filter\(f => \{([\s\S]*?)\}\);\s*\}, \[foods, tab, search/s;

code = code.replace(regex, (match, p1) => {
  // We need to also patch the inner logic of `search` since it's using the old logic in BaseAliments
  let inner = p1;
  const filterRegex = /if \(search\) \{[\s\S]*?const s = search\.toLowerCase\(\).*?if \(!name\.includes\(s\).*?return false;\s*\}/s;
  const newFilter = `if (search) {
        const s = search.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").trim();
        const sWords = s.split(/\\s+/);
        const name = (f.name || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const searchName = (f.searchName || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const brand = (f.brand || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const shop = (f.shop || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const combined = \`\${name} \${searchName} \${brand} \${shop}\`;
        
        for (const w of sWords) {
          if (!combined.includes(w)) return false;
        }
      }`;
  
  inner = inner.replace(filterRegex, newFilter);

  return `const result = foods.filter(f => {${inner}});
    if (search) {
      const s = search.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").trim();
      result.sort((a, b) => {
        const aName = (a.name || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const bName = (b.name || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        
        const aExact = aName === s;
        const bExact = bName === s;
        if (aExact && !bExact) return -1;
        if (bExact && !aExact) return 1;
        
        const aStarts = aName.startsWith(s);
        const bStarts = bName.startsWith(s);
        if (aStarts && !bStarts) return -1;
        if (bStarts && !aStarts) return 1;
        
        const aWord = aName.split(/\\s+/).some(w => w.startsWith(s));
        const bWord = bName.split(/\\s+/).some(w => w.startsWith(s));
        if (aWord && !bWord) return -1;
        if (bWord && !aWord) return 1;

        return aName.localeCompare(bName);
      });
    } else {
      result.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return result;
  }, [foods, tab, search`;
});

fs.writeFileSync('src/pages/BaseAliments.tsx', code);
