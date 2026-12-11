const fs = require('fs');
let code = fs.readFileSync('src/components/ClientQuickActions.tsx', 'utf8');

// 1. Request modal & handleSaveRequest
code = code.replace(
  "const [requestInput, setRequestInput] = useState<string>('');",
  "const [requestInput, setRequestInput] = useState<string>('');\n  const [requestCategory, setRequestCategory] = useState<string>('Demande de modification du programme');"
);

code = code.replace(
  "field: 'Général',",
  "field: requestCategory,"
);

const requestModalRegex = /<textarea[\s\S]*?<\/textarea>/;
const newRequestModal = `<select value={requestCategory} onChange={(e) => setRequestCategory(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-amber-500 focus:outline-none">
                <option value="Demande de modification du programme">Demande de modification du programme</option>
                <option value="Ajustement alimentaire">Ajustement alimentaire</option>
                <option value="Demande particulière">Demande particulière</option>
                <option value="Question">Question</option>
                <option value="Autre">Autre</option>
              </select>
              <textarea 
                value={requestInput}
                onChange={(e) => setRequestInput(e.target.value)}
                placeholder="Détaillez votre demande..."
                className="w-full h-32 bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-amber-500 focus:outline-none"
              ></textarea>`;
code = code.replace(requestModalRegex, newRequestModal);


// 2. Cheat meal -> addChangeRequest
code = code.replace(
  "setCheatMealDesc('');\n  };",
  `setCheatMealDesc('');
    
    // Alerte Admin
    addChangeRequest({
      id: uuidv4(),
      clientId: currentUser.id,
      clientName: currentUser.name,
      date: today,
      field: 'Écart alimentaire',
      requestMessage: \`\${cheatMealName} \${cheatMealDesc ? '- ' + cheatMealDesc : ''}\`,
      status: 'pending'
    });
  };`
);


// 3. Check-in Modal
code = code.replace(
  "const [checkInState, setCheckInState] = useState({",
  "const [includeWaist, setIncludeWaist] = useState(false);\n  const [includeBodyFat, setIncludeBodyFat] = useState(false);\n  const [checkInState, setCheckInState] = useState({"
);

code = code.replace(
  "waist: '',",
  "waist: '',\n    bodyFat: '',"
);

code = code.replace(
  /const handleSaveCheckIn = \(\) => \{[\s\S]*?addCheckIn\(\{[\s\S]*?id: uuidv4\(\),[\s\S]*?clientId: currentUser\.id,[\s\S]*?date: today,[\s\S]*?weight: avgW, \/\/ The average weight of the week![\s\S]*?waist: parseFloat\(checkInState\.waist\) \|\| 0,[\s\S]*?adherence: checkInState\.adherence,[\s\S]*?hunger: 5,[\s\S]*?energy: 5,[\s\S]*?sleep: 5,[\s\S]*?stress: 5,[\s\S]*?digestion: 5,[\s\S]*?notes: checkInState\.notes[\s\S]*?\}\);[\s\S]*?\/\/ We also generate an alert\/change request for the coach to see easily.[\s\S]*?const note = `Check-in validé. Poids moyen de la semaine : \$\{avgW\}kg \(\$\{weeklyCount\} pesées\). Tour de taille : \$\{checkInState.waist\}cm.`;[\s\S]*?addChangeRequest\(\{[\s\S]*?id: uuidv4\(\),[\s\S]*?clientId: currentUser.id,[\s\S]*?clientName: currentUser.name,[\s\S]*?date: today,[\s\S]*?field: 'Check-in',[\s\S]*?requestMessage: note,[\s\S]*?status: 'pending'[\s\S]*?\}\);/,
  `const handleSaveCheckIn = () => {
    const avgW = weeklyAvg ? parseFloat(weeklyAvg) : (lastWeight || 0);
    
    addCheckIn({
      id: uuidv4(),
      clientId: currentUser.id,
      date: today,
      weight: avgW,
      waist: includeWaist ? (parseFloat(checkInState.waist) || 0) : undefined,
      bodyFat: includeBodyFat ? (parseFloat(checkInState.bodyFat) || 0) : undefined,
      adherence: checkInState.adherence,
      hunger: 5,
      energy: 5,
      sleep: 5,
      stress: 5,
      digestion: 5,
      notes: checkInState.notes
    });

    let note = \`Poids moyen : \${avgW}kg (\${weeklyCount} pesées).\`;
    if (includeWaist) note += \` Tour de taille : \${checkInState.waist}cm.\`;
    if (includeBodyFat) note += \` Masse grasse : \${checkInState.bodyFat}%.\`;
    
    addChangeRequest({
      id: uuidv4(),
      clientId: currentUser.id,
      clientName: currentUser.name,
      date: today,
      field: 'Check-in validé',
      requestMessage: note,
      status: 'pending'
    });`
);

const checkInInputsRegex = /<div>\s*<label className="block text-sm text-zinc-400 mb-1">Tour de taille \(cm\)<\/label>\s*<input type="number" step="0\.1" value=\{checkInState\.waist\}[\s\S]*?<\/div>/;
const newCheckInInputs = `<div className="flex items-center justify-between mb-2">
                <label className="text-sm text-zinc-400">Tour de taille</label>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-zinc-500">{includeWaist ? 'Activé' : 'Désactivé'}</span>
                  <input type="checkbox" checked={includeWaist} onChange={(e) => setIncludeWaist(e.target.checked)} className="accent-emerald-500" />
                </div>
              </div>
              {includeWaist && (
                <input type="number" step="0.1" value={checkInState.waist} onChange={e => setCheckInState({...checkInState, waist: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-emerald-500 focus:outline-none" placeholder="Ex: 85.5 cm" />
              )}

              <div className="flex items-center justify-between mb-2">
                <label className="text-sm text-zinc-400">Taux de masse grasse</label>
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-zinc-500">{includeBodyFat ? 'Activé' : 'Désactivé'}</span>
                  <input type="checkbox" checked={includeBodyFat} onChange={(e) => setIncludeBodyFat(e.target.checked)} className="accent-emerald-500" />
                </div>
              </div>
              {includeBodyFat && (
                <input type="number" step="0.1" value={checkInState.bodyFat} onChange={e => setCheckInState({...checkInState, bodyFat: e.target.value})} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-4 focus:border-emerald-500 focus:outline-none" placeholder="Ex: 14.5 %" />
              )}`;

code = code.replace(checkInInputsRegex, newCheckInInputs);

fs.writeFileSync('src/components/ClientQuickActions.tsx', code);
