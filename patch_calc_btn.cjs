const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const oldBtnCode = `const data = await res.json();
                                  handleUpdateSettings({ baseKcal: data.baseKcal, proteinTarget: data.proteinTarget, carbsTarget: data.carbsTarget, fatsTarget: data.fatsTarget });
                                }`;

const newBtnCode = `const data = await res.json();
                                  const val = clientSettings.dietIntensity || 'moderee';
                                  let newObjective = 'sèche';
                                  let newObjectiveDetails = '';
                                  if (val.startsWith('tres_peu_restrictive') || val === 'moderee' || val === 'tres_restrictive') {
                                    newObjective = 'sèche';
                                    newObjectiveDetails = val === 'tres_peu_restrictive' ? 'Très peu restrictive' : (val === 'moderee' ? 'Modérée' : 'Très restrictive');
                                  } else if (val === 'maintien_strict') {
                                    newObjective = 'maintien';
                                  } else if (val === 'pm_legere' || val === 'pm_intense') {
                                    newObjective = 'prise_de_masse';
                                    newObjectiveDetails = val === 'pm_legere' ? 'Légère' : 'Intense';
                                  }
                                  
                                  updateUser(currentClient.id, { 
                                    objective: newObjective, 
                                    objectiveDetails: newObjectiveDetails, 
                                    settings: { ...clientSettings, dietIntensity: val, baseKcal: data.baseKcal, proteinTarget: data.proteinTarget, carbsTarget: data.carbsTarget, fatsTarget: data.fatsTarget } 
                                  });
                                }`;

code = code.replace(oldBtnCode, newBtnCode);

// Also let's fix getObjectiveDisplay just in case
const oldGetObj = `const getObjectiveDisplay = (client: any, settings: any) => {`;
const newGetObj = `const getObjectiveDisplay = (client: any, settings: any) => {
  if (client.objective) {
    const base = client.objective === 'sèche' ? 'Sèche' : (client.objective === 'prise_de_masse' ? 'Prise de masse' : 'Maintien');
    return \`\${base} \${client.objectiveDetails ? '(' + client.objectiveDetails + ')' : ''}\`.trim();
  }`;

code = code.replace(oldGetObj, newGetObj);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
