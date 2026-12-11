const sWords = ["oeuf", "oeufs", "boeuf", "cacahuete", "cacahuetes"];
const dbWords = ["oeuf", "boeuf", "cacahuete"];

function matchWord(w, word) {
  // We want to tolerate singular/plural differences, and avoid oeuf matching boeuf.
  // If word is "oeuf" and w is "oeufs" -> w.startsWith(word) is true.
  // If word is "oeufs" and w is "oeuf" -> word.startsWith(w) is true.
  return word.startsWith(w) || w.startsWith(word);
}

for (const w of sWords) {
  for (const dbW of dbWords) {
     console.log(`User: ${w} | DB: ${dbW} -> Match? ${matchWord(w, dbW)}`);
  }
}
