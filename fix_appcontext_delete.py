import re

with open('src/store/AppContext.tsx', 'r') as f:
    content = f.read()

old_pmm_logic = """          prepMyMeals: (function() {
            let loaded = parsed.prepMyMeals || [];
            const defaultIds = defaultPrepMyMeals.map(d => d.id);
            loaded = loaded.filter((p: any) => !defaultIds.includes(p.id));
            return [...defaultPrepMyMeals, ...loaded];
          })(),"""

new_pmm_logic = """          prepMyMeals: (function() {
            let loaded = parsed.prepMyMeals?.length ? parsed.prepMyMeals : defaultPrepMyMeals;
            return loaded.map((p: any) => p.ranking === 'XL' ? { ...p, ranking: '1 kg' } : p);
          })(),"""

content = content.replace(old_pmm_logic, new_pmm_logic)

with open('src/store/AppContext.tsx', 'w') as f:
    f.write(content)
