const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const regex = /return foods\.filter\(f => \{([\s\S]*?)\}\);\s*\}, \[foods, tab, search/s;

code = code.replace(regex, (match, p1) => {
  return `const result = foods.filter(f => {${p1}});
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

fs.writeFileSync('src/components/DietGenerator.tsx', code);
