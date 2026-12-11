const s = "oeuf";
const target1 = "faux-filet de boeuf";
const target2 = "oeuf entier";

// If user searches "oeuf", they don't want "boeuf".
// A simple way is to check word boundaries: `\\b${s}`
// But in JS, `\b` works on ASCII. Since we normalized and replaced diacritics, it's ASCII.
const regex = new RegExp(`\\b${s}`, 'i');
console.log("boeuf:", regex.test(target1));
console.log("oeuf:", regex.test(target2));
