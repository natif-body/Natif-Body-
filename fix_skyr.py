import re

with open('src/lib/measurements.ts', 'r') as f:
    content = f.read()

# Make Skyr/Fromage blanc more precise
skyr_old = """  if (name.includes('skyr') || name.includes('fromage blanc') || name.includes('yaourt') || name.includes('petit suisse')) {
    const bowls = roundHalf(amount / 150);
    const spoons = roundInt(amount / 20);
    if (amount >= 100) return bowls > 0 ? formatPlural(bowls, 'bol', 'bols') : null;
    return spoons > 0 ? formatPlural(spoons, 'c. à soupe', 'c. à soupe') : null;
  }"""

skyr_new = """  if (name.includes('skyr') || name.includes('fromage blanc') || name.includes('yaourt') || name.includes('petit suisse')) {
    if (amount >= 400 && amount <= 500) return "1 grand pot (~500g)";
    if (amount > 100 && amount < 150) return "1 pot individuel";
    const bowls = roundHalf(amount / 150);
    const spoons = roundInt(amount / 20);
    if (amount >= 100) return bowls > 0 ? formatPlural(bowls, 'bol', 'bols') : null;
    return spoons > 0 ? formatPlural(spoons, 'c. à soupe', 'c. à soupe') : null;
  }"""

content = content.replace(skyr_old, skyr_new)

with open('src/lib/measurements.ts', 'w') as f:
    f.write(content)
