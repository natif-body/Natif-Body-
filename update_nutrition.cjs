const fs = require('fs');

let summary = fs.readFileSync('src/components/NutritionSummary.tsx', 'utf8');
summary = summary.replace(/interface Props \{/, 'interface Props {\n  isCoach?: boolean;');
summary = summary.replace(/const \{ user, currentPlan, foods, prepMyMeals, supplements \} = /g, 'const { user, currentPlan, foods, prepMyMeals, supplements, isCoach } = ');
summary = summary.replace(/export const NutritionSummary: React\.FC<Props> = \(\{ user, currentPlan, foods, prepMyMeals, supplements \}\) => \{/, 'export const NutritionSummary: React.FC<Props> = ({ user, currentPlan, foods, prepMyMeals, supplements, isCoach }) => {');

// Adjust the texts
summary = summary.replace(/let message = "Objectif couvert par le plan";/,
`let message = isCoach ? "Couverture optimale." : "Votre objectif est parfaitement couvert par ce plan !";`);
summary = summary.replace(/if \(coverage < 80\) message = "Objectif insuffisamment couvert";/,
`if (coverage < 80) message = isCoach ? "Sous-dosage, objectif non atteint." : "L'apport prévu est un peu juste par rapport à vos besoins.";`);
summary = summary.replace(/if \(coverage > 110\) message = "Apport supérieur à l'objectif";/,
`if (coverage > 110) message = isCoach ? "Surdosage à vérifier." : "Cet apport est supérieur à votre objectif, voyez avec votre coach si besoin.";`);

fs.writeFileSync('src/components/NutritionSummary.tsx', summary);

let plan = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');
plan = plan.replace(/<NutritionSummary user=\{targetUser\} currentPlan=\{currentPlan\} foods=\{foods\} prepMyMeals=\{prepMyMeals\} supplements=\{supplements\} \/>/,
`<NutritionSummary user={targetUser} currentPlan={currentPlan} foods={foods} prepMyMeals={prepMyMeals} supplements={supplements} isCoach={currentUser.role === 'admin' || currentUser.role === 'coach'} />`);
fs.writeFileSync('src/pages/PlanDuJour.tsx', plan);

console.log("Updated NutritionSummary");
