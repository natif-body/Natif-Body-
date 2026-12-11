const targetP = 189;
const targetC = 368;
const targetF = 86;

let currentP = 82 + 5.5; // PMM + fixed
let currentC = 150 + 26.6;
let currentF = 14 + 9.4;

const foods = [
  { id: 'f_whey', p: 0.94, c: 0.012, f: 0.004 },
  { id: 'f_avoine', p: 0.135, c: 0.587, f: 0.07 },
  { id: 'f_huile_olive', p: 0, c: 0, f: 1.0 }
];

let amounts = { f_whey: 0, f_avoine: 0, f_huile_olive: 0 };

for (let step = 0; step < 5000; step++) {
  let bestFood = null;
  let bestError = (targetP - currentP)**2 + (targetC - currentC)**2 + (targetF - currentF)**2;
  
  for (let food of foods) {
    let newP = currentP + food.p;
    let newC = currentC + food.c;
    let newF = currentF + food.f;
    let newError = (targetP - newP)**2 + (targetC - newC)**2 + (targetF - newF)**2;
    if (newError < bestError) {
      bestError = newError;
      bestFood = food;
    }
  }
  
  if (!bestFood) break; // Local minimum
  
  currentP += bestFood.p;
  currentC += bestFood.c;
  currentF += bestFood.f;
  amounts[bestFood.id] += 1;
}

console.log("Final macros:", { P: currentP, C: currentC, F: currentF });
console.log("Amounts:", amounts);
