import re

with open('src/types.ts', 'r') as f:
    content = f.read()

target = "  proteinTarget: number;"
replacement = "  proteinTarget: number;\n  carbsTarget?: number;\n  fatsTarget?: number;"

if "carbsTarget?: number" not in content:
    content = content.replace(target, replacement)
    with open('src/types.ts', 'w') as f:
        f.write(content)
    print("Added carbsTarget and fatsTarget to types.ts")
