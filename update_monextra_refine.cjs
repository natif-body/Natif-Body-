const fs = require('fs');
let code = fs.readFileSync('src/pages/MonExtra.tsx', 'utf8');

// 1. Add states
code = code.replace(
  "const [recalculatedPlan, setRecalculatedPlan] = useState<MealPlanConfig | null>(null);",
  `const [recalculatedPlan, setRecalculatedPlan] = useState<MealPlanConfig | null>(null);\n  const [isRefining, setIsRefining] = useState(false);\n  const [precisionText, setPrecisionText] = useState('');\n  const [isRefiningLoading, setIsRefiningLoading] = useState(false);`
);

// 2. Modify handleProcess
code = code.replace(
  "const handleProcess = async () => {",
  "const handleProcess = async (precision?: string) => {"
);

code = code.replace(
  "body: JSON.stringify({ text: description, imageBase64: image })",
  "body: JSON.stringify({ text: precision ? description + '\\nPrécision supplémentaire : ' + precision : description, imageBase64: image })"
);

// We need to use `precision` loading state if we are refining
code = code.replace(
  "setIsLoading(true);",
  "if (precision) setIsRefiningLoading(true); else setIsLoading(true);"
);

code = code.replace(
  "setIsLoading(false);",
  "setIsLoading(false);\n      setIsRefiningLoading(false);\n      if (precision) { setIsRefining(false); setPrecisionText(''); }"
);

// 3. Add the UI in the popup
const extraBoxTarget = `
              {/* Extra Box */}
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                <p className="text-xs text-emerald-500 font-bold uppercase tracking-wider mb-2">Ton extra estimé</p>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-zinc-100">{estimatedExtra.itemsIdentified?.join(', ') || 'Extra'}</p>
                    <p className="text-sm text-zinc-400 mt-1">{estimatedExtra.protein}g P • {estimatedExtra.carbs}g G • {estimatedExtra.fat}g L</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-emerald-400 text-xl">{estimatedExtra.kcal} kcal</p>
                  </div>
                </div>
                {!isRefining ? (
                  <div className="mt-4 pt-3 border-t border-zinc-800/50 flex justify-between items-center">
                    <p className="text-xs text-zinc-600 italic">* L'IA s'est trompée ?</p>
                    <button 
                      onClick={() => setIsRefining(true)}
                      className="text-xs font-medium text-emerald-500 hover:text-emerald-400 flex items-center bg-emerald-500/10 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Apporter une précision
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 pt-3 border-t border-zinc-800/50 space-y-3 animate-in fade-in slide-in-from-top-2">
                    <textarea
                      value={precisionText}
                      onChange={e => setPrecisionText(e.target.value)}
                      placeholder="Ex: C'était une demi pizza, j'ai pris de la mayo..."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-3 text-sm text-zinc-100 focus:ring-emerald-500 focus:border-emerald-500"
                      rows={2}
                    />
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => setIsRefining(false)}
                        className="flex-1 py-2 bg-zinc-800 text-zinc-300 text-xs font-bold rounded-lg hover:bg-zinc-700"
                      >
                        Annuler
                      </button>
                      <button 
                        onClick={() => handleProcess(precisionText)}
                        disabled={!precisionText || isRefiningLoading}
                        className="flex-1 py-2 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-500 flex items-center justify-center disabled:opacity-50"
                      >
                        {isRefiningLoading ? <RefreshCw className="w-3 h-3 animate-spin mr-1" /> : null}
                        {isRefiningLoading ? 'Recalcul...' : 'Mettre à jour'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
`;

code = code.replace(
  /<div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">[\s\S]*?<\/div>[\s]*\{\/\* Plan Box \*\/\}/g,
  extraBoxTarget.trim() + '\n\n              {/* Plan Box */}'
);

fs.writeFileSync('src/pages/MonExtra.tsx', code);
