import re

with open('src/lib/measurements.ts', 'r') as f:
    content = f.read()

avoine_old = """  if (name.includes('avoine')) {
    const spoons = roundInt(amount / 10);
    return spoons > 0 ? formatPlural(spoons, 'c. à soupe', 'c. à soupe') : null;
  }"""

avoine_new = """  if (name.includes('avoine')) {
    if (amount >= 40) {
      const bowls = roundHalf(amount / 50); // 50g = ~1 bol
      return bowls > 0 ? formatPlural(bowls, 'bol', 'bols') : null;
    }
    const spoons = roundInt(amount / 10);
    return spoons > 0 ? formatPlural(spoons, 'c. à soupe bombée', 'c. à soupe bombées') : null;
  }"""

content = content.replace(avoine_old, avoine_new)

with open('src/lib/measurements.ts', 'w') as f:
    f.write(content)
