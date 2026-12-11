const fs = require('fs');
let code = fs.readFileSync('src/pages/coach/ClientProfile.tsx', 'utf8');

const regex = /onChange=\{\(e\) => handleUpdateSettings\(\{ dietIntensity: e.target.value \}\)\}/;
const newOnChange = `onChange={(e) => { 
                              const val = e.target.value;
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
                              updateUser(client.id, { 
                                objective: newObjective as any, 
                                objectiveDetails: newObjectiveDetails, 
                                settings: { ...clientSettings, dietIntensity: val } 
                              });
                            }}`;

code = code.replace(regex, newOnChange);

fs.writeFileSync('src/pages/coach/ClientProfile.tsx', code);
