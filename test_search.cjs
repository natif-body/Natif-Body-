const s = "oeuf";
const target1 = "Faux-filet de bœuf";
const target2 = "Oeuf entier";
const target3 = "Cacahuètes";

function norm(str) {
  return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

console.log("bœuf:", norm(target1));
console.log("oeuf:", norm(target2));
console.log("cacahuète:", norm(target3));

console.log("boeuf includes oeuf?", norm(target1).includes(norm("oeuf")));
console.log("bœuf includes oeuf?", norm(target1).includes(norm("œ")));

// What if the user types "oeuf" ?
