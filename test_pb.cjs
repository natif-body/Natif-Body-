const sWords = ["beurre", "cacahuete"];
const combined = "beurre de cacahuete arachide peanut butter"; // example normalized combined string

for (const w of sWords) {
  const regex = new RegExp(`\\b${w}`, 'i');
  console.log(`Testing ${w}:`, regex.test(combined));
}
