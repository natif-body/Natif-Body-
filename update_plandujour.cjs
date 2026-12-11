const fs = require('fs');
let code = fs.readFileSync('src/pages/PlanDuJour.tsx', 'utf8');

const banner = `
      {currentPlan?.isCustom && (
        <div className="bg-emerald-950/30 border border-emerald-900/50 p-4 rounded-xl mb-6">
          <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-emerald-500 font-bold">!</span>
            </div>
            <div>
              <h4 className="text-emerald-400 font-bold mb-1">Plan rééquilibré après ton extra</h4>
              <p className="text-sm text-zinc-300">
                La suite de ta journée a été adaptée pour tenir compte de ton extra, sans restriction excessive. Les repas déjà consommés n'ont pas été modifiés.
              </p>
            </div>
          </div>
        </div>
      )}
`;

code = code.replace('{/* Sélecteur de type de journée */}', banner + '\n      {/* Sélecteur de type de journée */}');

fs.writeFileSync('src/pages/PlanDuJour.tsx', code);
