const target = "blanc d'oeuf".toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const s = "oeuf";
const regex = new RegExp(`\\b${s}`, 'i');
console.log("blanc d'oeuf:", regex.test(target));

const target2 = "l'oeuf";
console.log("l'oeuf:", regex.test(target2));

const target3 = "boeuf";
console.log("boeuf:", regex.test(target3));

const target4 = "faux-filet de boeuf";
console.log("faux-filet de boeuf:", regex.test(target4));
