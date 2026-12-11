const fs = require('fs');
let code = fs.readFileSync('src/pages/SignupWizard.tsx', 'utf8');

const exclusionsBlock = `
                <div className="col-span-2">
                  <label className="block text-sm mb-2 font-medium">Exclusions alimentaires et régimes particuliers</label>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    {[
                      { id: 'sans_viande', label: 'Je ne mange pas de viande' },
                      { id: 'sans_poisson', label: 'Je ne mange pas de poisson' },
                      { id: 'sans_oeufs', label: "Je ne mange pas d'œufs" },
                      { id: 'vegetarien', label: 'Végétarien' },
                      { id: 'vegan', label: 'Végétalien / Vegan' },
                      { id: 'sans_lactose', label: 'Intolérance au lactose' },
                    ].map(exc => (
                      <label key={exc.id} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dietaryExclusions.includes(exc.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setDietaryExclusions([...dietaryExclusions, exc.id]);
                            } else {
                              setDietaryExclusions(dietaryExclusions.filter(id => id !== exc.id));
                            }
                          }}
                          className="rounded bg-zinc-900 border-zinc-700 text-emerald-600 focus:ring-emerald-600"
                        />
                        <span className="text-zinc-300">{exc.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
`;

code = code.replace(/<div className="col-span-2">\n {18}<label className="block text-sm mb-1">Aliments préférés/, exclusionsBlock + '\n                <div className="col-span-2">\n                  <label className="block text-sm mb-1">Aliments préférés');

fs.writeFileSync('src/pages/SignupWizard.tsx', code);
