const sWords = ["oeuf", "oeufs", "boeuf", "cacahuete", "cacahuetes", "arachide"];
const combinedWords = ["vitamine", "a", "beurre", "de", "cacahuete", "arachide", "oeuf", "boeuf"];

const matchWord = (w, cw) => {
  if (cw.startsWith(w)) return true;
  if (w === cw + 's' || w === cw + 'x') return true;
  return false;
};

for (const w of sWords) {
  const matches = combinedWords.filter(cw => matchWord(w, cw));
  console.log(`User typed: "${w}" -> matched DB words: [${matches.join(', ')}]`);
}
