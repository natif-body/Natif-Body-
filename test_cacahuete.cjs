const s = "beurre de cacahuète".toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const sWords = s.split(/\s+/);
const target = "Beurre de Cacahuète Crunchy";
const name = target.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const combined = `${name}  `;
let match = true;
for (const w of sWords) {
  if (!combined.includes(w)) match = false;
}
console.log(match);
