const fs = require('fs');
let code = fs.readFileSync('src/pages/RepasLibre.tsx', 'utf8');

// Replace UI inputs
const oldInputs = `<div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-4">
              <input 
                type="number" 
                value={estimatedKcal}
                onChange={(e) => setEstimatedKcal(e.target.value === '' ? '' : Number(e.target.value))}
                step={100}
                placeholder="0"
                className="w-32 bg-zinc-950 border border-zinc-800 text-zinc-50 text-lg font-bold rounded-xl focus:ring-zinc-100 focus:border-zinc-100 block p-3"
              />
              <span className="text-zinc-400 font-medium">kcal</span>
            </div>
            
            <div className="flex items-center space-x-3 sm:border-l sm:border-zinc-800 sm:pl-4">`;

const newInputs = `<div className="flex flex-col space-y-4">
            <input 
                type="text" 
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                placeholder="Nom du repas (ex: Pizza)"
                className="w-full sm:w-2/3 bg-zinc-950 border border-zinc-800 text-zinc-50 font-bold rounded-xl focus:border-emerald-500 focus:outline-none p-3"
              />
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="flex items-center space-x-4">
              <input 
                type="number" 
                value={estimatedKcal}
                onChange={(e) => setEstimatedKcal(e.target.value === '' ? '' : Number(e.target.value))}
                step={100}
                placeholder="0"
                className="w-32 bg-zinc-950 border border-zinc-800 text-zinc-50 text-lg font-bold rounded-xl focus:border-emerald-500 focus:outline-none block p-3"
              />
              <span className="text-zinc-400 font-medium">kcal</span>
            </div>
            
            <div className="flex items-center space-x-3 sm:border-l sm:border-zinc-800 sm:pl-4">`;

code = code.replace(oldInputs, newInputs);
code = code.replace("</label>\n\n\n          <div className=\"flex flex-col space-y-4\">", "</label>\n          <div className=\"flex flex-col space-y-4\">");


// Add popup at bottom
const oldEnd = `      {transcript && (
        <div className="fixed bottom-6 right-6 max-w-md bg-zinc-800 border border-emerald-900 shadow-xl rounded-xl p-4 animate-in fade-in slide-in-from-bottom-4 z-50">`;

const newEnd = `      {showDeclarePopup && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-zinc-900 rounded-2xl p-6 max-w-md w-full border border-emerald-900/50 shadow-xl">
            <div className="flex flex-col items-center mb-6 text-center">
              <div className="w-12 h-12 bg-emerald-950/50 rounded-full flex items-center justify-center mb-3">
                <Send className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className="text-xl font-bold text-zinc-50 mb-1">Souhaitez-vous déclarer ce repas à votre coach ?</h3>
              <p className="text-sm text-zinc-400">Les informations seront automatiquement transmises.</p>
            </div>
            
            <div className="bg-zinc-950 rounded-xl p-4 mb-4 border border-zinc-800">
              <div className="mb-2">
                <span className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Repas</span>
                <p className="font-medium text-zinc-100">{mealName || 'Non précisé'}</p>
              </div>
              <div>
                <span className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Calories estimées</span>
                <p className="font-medium text-emerald-400">{estimatedKcal ? \`\${estimatedKcal} kcal\` : 'Non précisé'}</p>
              </div>
            </div>

            <textarea 
              value={declarationNote}
              onChange={(e) => setDeclarationNote(e.target.value)}
              placeholder="Ajouter une note pour le coach (optionnel)..."
              className="w-full h-24 bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-white mb-6 focus:border-emerald-500 focus:outline-none text-sm"
            ></textarea>

            <div className="flex space-x-3">
              <button onClick={() => setShowDeclarePopup(false)} className="flex-1 py-3 bg-zinc-800 text-white font-bold rounded-lg hover:bg-zinc-700 transition-colors">
                Non merci
              </button>
              <button onClick={handleDeclareMeal} className="flex-1 py-3 bg-emerald-500 text-zinc-950 font-bold rounded-lg hover:bg-emerald-400 transition-colors">
                Déclarer ce repas
              </button>
            </div>
          </div>
        </div>
      )}
      
      {transcript && (
        <div className="fixed bottom-6 right-6 max-w-md bg-zinc-800 border border-emerald-900 shadow-xl rounded-xl p-4 animate-in fade-in slide-in-from-bottom-4 z-[40]">`;

code = code.replace(oldEnd, newEnd);

// If user clicks a button to manually declare, we need a button.
const warningRegex = /\{warning && \([\s\S]*?\}\)/;
const warningReplacement = `{warning && (
            <div className="mt-4 bg-amber-950/30 p-4 rounded-xl border border-amber-900/50 flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-amber-400">{warning}</p>
            </div>
          )}
          
          <div className="mt-8 pt-6 border-t border-zinc-800 flex justify-center">
             <button onClick={() => setShowDeclarePopup(true)} className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl transition-colors border border-zinc-700 flex items-center">
                <Send className="w-5 h-5 mr-2 text-zinc-400" /> Transmettre à mon coach
             </button>
          </div>`;

code = code.replace(warningRegex, warningReplacement);
fs.writeFileSync('src/pages/RepasLibre.tsx', code);
