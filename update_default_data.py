import re

with open('src/data/defaultData.ts', 'r') as f:
    content = f.read()

content = content.replace("  proteinTarget: 185,", "  proteinTarget: 185,\n  carbsTarget: 220,\n  fatsTarget: 70,")

with open('src/data/defaultData.ts', 'w') as f:
    f.write(content)
