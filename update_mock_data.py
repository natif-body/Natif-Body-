import re

with open('src/data/defaultData.ts', 'r') as f:
    content = f.read()

# I will set the baseKcal, proteinTarget, carbsTarget, fatsTarget to undefined
# Let's just remove them so they are undefined
content = content.replace("  baseKcal: 2000,\n", "  baseKcal: 0 as any,\n")
content = content.replace("  proteinTarget: 185,\n", "  proteinTarget: 0 as any,\n")
content = content.replace("  carbsTarget: 220,\n", "  carbsTarget: 0 as any,\n")
content = content.replace("  fatsTarget: 70,\n", "  fatsTarget: 0 as any,\n")

with open('src/data/defaultData.ts', 'w') as f:
    f.write(content)
print("Updated mock data")
