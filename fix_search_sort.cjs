const fs = require('fs');
let code = fs.readFileSync('src/components/DietGenerator.tsx', 'utf8');

const filterRegex = /return foods\.filter\(f => \{.*?\}\);\s*\}, \[foods, tab, search/s;

const newBlock = `
    const result = foods.filter(f => {
      if (f.family === 'Compléments') return false;

      // 1. Search
      if (search) {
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
      }

      // 2. Shop Logic
      if (!selectedShops.includes('Toutes les enseignes')) {
        let matchShop = false;
        if (selectedShops.includes('Général') && f.foodType === 'generic') matchShop = true;
        
        for (const shop of selectedShops) {
          if (shop !== 'Général' && (f.shop?.includes(shop) || f.foodType === 'generic')) {
            matchShop = true;
            break;
          }
        }
        if (!matchShop) return false;
      }

      // 3. Source Logic
      if (!selectedSources.includes('Toutes')) {
        let matchSource = false;
        if (selectedSources.includes('Génériques') && f.foodType === 'generic') matchSource = true;
        if (selectedSources.includes('Produits du commerce') && f.foodType === 'custom') matchSource = true;
        if (selectedSources.includes('Mes produits personnalisés') && f.id.startsWith('f_u_')) matchSource = true;
        if (!matchSource) return false;
      }

      // 4. Family
      if (!selectedFamilies.includes('Tout') && !selectedFamilies.includes(f.family || 'Autres')) return false;

      // 5. Advanced Filters
      if (selectedAdvanced.includes('Riche en protéines') && (!f.protein || f.protein < 15)) return false;
      if (selectedAdvanced.includes('Faible en calories') && (!f.kcal || f.kcal > 150)) return false;
      if (selectedAdvanced.includes('Sans sucres ajoutés') && (f.sugar && f.sugar > 5)) return false;

      return true;
    });

    if (search) {
      const s = search.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").trim();
      result.sort((a, b) => {
        const aName = (a.name || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        const bName = (b.name || '').toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
        
        // Exact match
        if (aName === s && bName !== s) return -1;
        if (bName === s && aName !== s) return 1;
        
        // Starts with search term
        const aStarts = aName.startsWith(s);
        const bStarts = bName.startsWith(s);
        if (aStarts && !bStarts) return -1;
        if (bStarts && !aStarts) return 1;
        
        // Word boundary match (e.g., "oeuf" in "oeuf entier" vs "boeuf")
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
  }, [foods, tab, search, selectedShops, selectedFamilies, selectedAdvanced, selectedSources`;

code = code.replace(/const result = foods\.filter\(f => \{.*?return result;\s*\}, \[foods, tab, search/s, "const result = " + newBlock); // Wait, this regex might be tricky if it's not matching exactly what I want.
fs.writeFileSync('src/components/DietGenerator.tsx_backup', code);
