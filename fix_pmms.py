import re

with open('src/store/AppContext.tsx', 'r') as f:
    content = f.read()

new_pmm_logic = """
          prepMyMeals: (function() {
            let loaded = parsed.prepMyMeals || [];
            const defaultIds = defaultPrepMyMeals.map(d => d.id);
            loaded = loaded.filter((p: any) => !defaultIds.includes(p.id));
            return [...defaultPrepMyMeals, ...loaded];
          })(),
"""

content = content.replace("prepMyMeals: parsed.prepMyMeals?.length ? parsed.prepMyMeals : defaultPrepMyMeals,", new_pmm_logic.strip())

with open('src/store/AppContext.tsx', 'w') as f:
    f.write(content)
