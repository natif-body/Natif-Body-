import re

with open('src/store/AppContext.tsx', 'r') as f:
    content = f.read()

# I want to ensure that `loaded` items from localStorage that match the IDs are also overwritten with these exact new default values.
# The user might have these in localStorage with the old wrong macros.

new_logic = """          prepMyMeals: (function() {
            let loaded = parsed.prepMyMeals?.length ? parsed.prepMyMeals : defaultPrepMyMeals;
            // Force update existing default PMMs in localStorage with their new macro values from code
            return loaded.map((p: any) => {
              const defaultMatch = defaultPrepMyMeals.find(d => d.id === p.id);
              if (defaultMatch) {
                return { ...p, ...defaultMatch, ranking: '1 kg' };
              }
              return p.ranking === 'XL' ? { ...p, ranking: '1 kg' } : p;
            });
          })(),"""

old_logic = """          prepMyMeals: (function() {
            let loaded = parsed.prepMyMeals?.length ? parsed.prepMyMeals : defaultPrepMyMeals;
            return loaded.map((p: any) => p.ranking === 'XL' ? { ...p, ranking: '1 kg' } : p);
          })(),"""

if old_logic in content:
    content = content.replace(old_logic, new_logic)
    with open('src/store/AppContext.tsx', 'w') as f:
        f.write(content)
