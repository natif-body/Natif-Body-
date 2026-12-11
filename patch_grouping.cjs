const fs = require('fs');
let code = fs.readFileSync('src/components/NutritionSummary.tsx', 'utf8');

// replace the single block with grouped blocks
const oldMicronutrientsBlock = /\/\* Micronutrients \/ Supplements \*\/[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*\);\s*\};\s*$/;

const newMicronutrientsBlock = `
        {/* Micronutrients / Supplements */}
        <div className="space-y-6">
          {activeSupplements.length === 0 ? (
            <div>
              <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <Beaker className="w-4 h-4" /> Micronutriments & Compléments
              </h4>
              <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl text-center text-zinc-500 text-sm">
                Aucun complément actif dans le protocole.
              </div>
            </div>
          ) : (
            <>
              {/* Vitamines */}
              {activeSupplements.some(s => s.name.toLowerCase().includes('vitamin') || s.name.toLowerCase().includes('vitamine')) && (
                <div>
                  <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Droplets className="w-4 h-4" /> Vitamines
                  </h4>
                  <div className="space-y-3">
                    {activeSupplements.filter(s => s.name.toLowerCase().includes('vitamin') || s.name.toLowerCase().includes('vitamine')).map(sup => renderSupplementGauge(sup))}
                  </div>
                </div>
              )}

              {/* Minéraux */}
              {activeSupplements.some(s => ['magnésium', 'magnesium', 'fer', 'zinc', 'calcium', 'potassium', 'sodium', 'sélénium', 'iode', 'phosphore'].some(m => s.name.toLowerCase().includes(m))) && (
                <div>
                  <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <BatteryCharging className="w-4 h-4" /> Minéraux
                  </h4>
                  <div className="space-y-3">
                    {activeSupplements.filter(s => ['magnésium', 'magnesium', 'fer', 'zinc', 'calcium', 'potassium', 'sodium', 'sélénium', 'iode', 'phosphore'].some(m => s.name.toLowerCase().includes(m))).map(sup => renderSupplementGauge(sup))}
                  </div>
                </div>
              )}

              {/* Autres Compléments */}
              {activeSupplements.some(s => !s.name.toLowerCase().includes('vitamin') && !s.name.toLowerCase().includes('vitamine') && !['magnésium', 'magnesium', 'fer', 'zinc', 'calcium', 'potassium', 'sodium', 'sélénium', 'iode', 'phosphore'].some(m => s.name.toLowerCase().includes(m))) && (
                <div>
                  <h4 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Beaker className="w-4 h-4" /> Autres Compléments
                  </h4>
                  <div className="space-y-3">
                    {activeSupplements.filter(s => !s.name.toLowerCase().includes('vitamin') && !s.name.toLowerCase().includes('vitamine') && !['magnésium', 'magnesium', 'fer', 'zinc', 'calcium', 'potassium', 'sodium', 'sélénium', 'iode', 'phosphore'].some(m => s.name.toLowerCase().includes(m))).map(sup => renderSupplementGauge(sup))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
`;

code = code.replace(oldMicronutrientsBlock, newMicronutrientsBlock);

// also I need to add renderSupplementGauge function
const renderGaugeInsertPoint = /const renderGauge = \(label: string, actual: number, target: number, unit: string, source: string, details\?: React\.ReactNode\) => \{[\s\S]*?return \([\s\S]*?<\/div>\n    \);\n  \};/;

const renderSupplementGaugeText = `
  const renderSupplementGauge = (sup: Supplement) => {
    let actualDose = sup.dose;
    let actualAmount = 1;
    let unit = "dose";
    let target = 1;
    let actual = 1;
    
    const isOmega3 = sup.name.toLowerCase().includes('omega') || sup.name.toLowerCase().includes('oméga');
    if (isOmega3) {
      if (currentPlan.omega3Dose > 0) {
        actualAmount = currentPlan.omega3Dose;
        target = 1; // Assuming 1 dose is the target
        unit = " dose(s)";
      }
    }

    return renderGauge(
      sup.name, 
      actualAmount, 
      target, 
      unit, 
      'Compléments',
      <div className="space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-zinc-500">Apports alimentaires</span>
          <span className="font-medium text-zinc-300">-</span>
        </div>
        <div className="flex justify-between">
          <span className="text-zinc-500">Apports compléments</span>
          <span className="font-medium text-zinc-300">{actualAmount} {unit} ({sup.dose})</span>
        </div>
      </div>
    );
  };
`;

code = code.replace(renderGaugeInsertPoint, (match) => {
  return match + "\n" + renderSupplementGaugeText;
});

fs.writeFileSync('src/components/NutritionSummary.tsx', code);
console.log("Patched grouping");
