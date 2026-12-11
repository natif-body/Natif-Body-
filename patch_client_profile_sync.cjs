const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

// 1. Get users from context
code = code.replace(
  "const { history, messages, settings, updateUser, updateSettings, foods, prepMyMeals, mealPlans, updateMealPlan, tracking } = useAppContext();",
  "const { history, messages, settings, updateUser, updateSettings, foods, prepMyMeals, mealPlans, updateMealPlan, tracking, users } = useAppContext();\n  const currentClient = users.find(u => u.id === client.id) || client;"
);

// 2. Replace client with currentClient for settings and rendering
code = code.replace(
  "const clientSettings = client.settings || settings;",
  "const clientSettings = currentClient.settings || settings;"
);

code = code.replace(
  "updateUser(client.id, { settings: { ...clientSettings, ...updates } });",
  "updateUser(currentClient.id, { settings: { ...clientSettings, ...updates } });"
);

// We need to replace all `client.` with `currentClient.` in the JSX where appropriate.
// Let's just do it for the header part.
const oldHeader = "Objectif : {client.objective === 'sèche' ? 'Sèche' : (client.objective === 'prise_de_masse' ? 'Prise de masse' : (client.objective === 'maintien' ? 'Maintien' : 'Non défini'))} {client.objectiveDetails ? `(${client.objectiveDetails})` : ''}";
const newHeader = "Objectif : {currentClient.objective === 'sèche' ? 'Sèche' : (currentClient.objective === 'prise_de_masse' ? 'Prise de masse' : (currentClient.objective === 'maintien' ? 'Maintien' : 'Non défini'))} {currentClient.objectiveDetails ? `(${currentClient.objectiveDetails})` : ''}";
code = code.replace(oldHeader, newHeader);

// And name/pin
code = code.replace(/<h2 className="text-2xl font-bold text-zinc-50">\{client\.name\}<\/h2>/, '<h2 className="text-2xl font-bold text-zinc-50">{currentClient.name}</h2>');
code = code.replace(/\{client\.pin && \(/, '{currentClient.pin && (');
code = code.replace(/Code PIN : <span className="font-mono text-zinc-200">\{client\.pin\}<\/span>/, 'Code PIN : <span className="font-mono text-zinc-200">{currentClient.pin}</span>');

// And in handleUpdateSettings for objective:
const oldObjUpdate = `updateUser(client.id, { 
                                objective: newObjective as any, 
                                objectiveDetails: newObjectiveDetails, 
                                settings: { ...clientSettings, dietIntensity: val } 
                              });`;
const newObjUpdate = `updateUser(currentClient.id, { 
                                objective: newObjective as any, 
                                objectiveDetails: newObjectiveDetails, 
                                settings: { ...clientSettings, dietIntensity: val } 
                              });`;
code = code.replace(oldObjUpdate, newObjUpdate);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
