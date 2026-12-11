const fs = require('fs');
let code = fs.readFileSync('src/pages/RepasLibre.tsx', 'utf8');

// Imports
code = code.replace(
  "import { Utensils, AlertTriangle, Mic, Square, Loader2, Send } from 'lucide-react';",
  "import { Utensils, AlertTriangle, Mic, Square, Loader2, Send, Wand2 } from 'lucide-react';"
);

// State
code = code.replace(
  "const [isAnalyzing, setIsAnalyzing] = useState(false);",
  "const [isAnalyzing, setIsAnalyzing] = useState(false);\n  const [isAnalyzingText, setIsAnalyzingText] = useState(false);"
);

const textFunction = `
  const estimateFromText = async () => {
    if (!mealName.trim()) {
      alert("Veuillez d'abord décrire votre repas ou entrer son nom dans le champ ci-dessus.");
      return;
    }
    
    setIsAnalyzingText(true);
    try {
      const res = await fetch('/api/estimate-meal-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: mealName }),
      });

      if (!res.ok) {
        throw new Error('Erreur API (Code ' + res.status + ')');
      }

      const data = await res.json();
      
      if (data.mealName) {
        setMealName(data.mealName);
      }
      if (data.kcal !== undefined) {
        setEstimatedKcal(data.kcal);
      }
      if (data.transcript) {
        setTranscript(data.transcript);
        setTimeout(() => setTranscript(null), 15000);
      }
      if (data.kcal !== undefined || data.mealName) {
        setShowDeclarePopup(true);
      }
    } catch (error) {
      console.error('Erreur traitement texte:', error);
      alert('Une erreur est survenue lors de l\\'estimation. Veuillez réessayer.');
    } finally {
      setIsAnalyzingText(false);
    }
  };
`;

code = code.replace(
  "const startRecording = async () => {",
  textFunction + "\n  const startRecording = async () => {"
);

// Update UI (inputs and buttons)
const oldInputs = `<div className="flex flex-col space-y-4">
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
            
            <div className="flex items-center space-x-3 sm:border-l sm:border-zinc-800 sm:pl-4">
              {isAnalyzing ? (
                <div className="flex items-center text-emerald-500 bg-emerald-950/30 px-4 py-2 rounded-xl border border-emerald-900/50">
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  <span className="text-sm font-medium">Analyse en cours...</span>
                </div>
              ) : isRecording ? (
                <button 
                  onClick={stopRecording}
                  className="flex items-center text-red-500 bg-red-950/30 px-4 py-2 rounded-xl border border-red-900/50 hover:bg-red-950/50 transition-colors animate-pulse"
                >
                  <Square className="w-5 h-5 mr-2 fill-current" />
                  <span className="text-sm font-medium">Arrêter l'enregistrement</span>
                </button>
              ) : (
                <button 
                  onClick={startRecording}
                  className="flex items-center text-zinc-300 bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800 hover:border-emerald-500 hover:text-emerald-500 transition-colors group"
                >
                  <Mic className="w-5 h-5 mr-2 group-hover:text-emerald-500 text-zinc-400 transition-colors" />
                  <span className="text-sm font-medium">Estimer par la voix (IA)</span>
                </button>
              )}
            </div>
          </div>`;

const newInputs = `<div className="flex flex-col space-y-4">
            <textarea 
                value={mealName}
                onChange={(e) => setMealName(e.target.value)}
                placeholder="Décrivez votre repas ou entrez son nom (ex: 1 pizza 4 fromages avec un dessert)..."
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-50 rounded-xl focus:border-emerald-500 focus:outline-none p-3 resize-none min-h-[80px]"
              ></textarea>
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
            
            <div className="flex flex-wrap items-center gap-3 sm:border-l sm:border-zinc-800 sm:pl-4">
              {isAnalyzing || isAnalyzingText ? (
                <div className="flex items-center text-emerald-500 bg-emerald-950/30 px-4 py-2 rounded-xl border border-emerald-900/50">
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  <span className="text-sm font-medium">Analyse en cours...</span>
                </div>
              ) : isRecording ? (
                <button 
                  onClick={stopRecording}
                  className="flex items-center text-red-500 bg-red-950/30 px-4 py-2 rounded-xl border border-red-900/50 hover:bg-red-950/50 transition-colors animate-pulse"
                >
                  <Square className="w-5 h-5 mr-2 fill-current" />
                  <span className="text-sm font-medium">Arrêter</span>
                </button>
              ) : (
                <>
                  <button 
                    onClick={estimateFromText}
                    className="flex items-center text-zinc-300 bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800 hover:border-emerald-500 hover:text-emerald-500 transition-colors group"
                  >
                    <Wand2 className="w-5 h-5 mr-2 group-hover:text-emerald-500 text-zinc-400 transition-colors" />
                    <span className="text-sm font-medium">Estimer (Texte)</span>
                  </button>
                  <button 
                    onClick={startRecording}
                    className="flex items-center text-zinc-300 bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800 hover:border-emerald-500 hover:text-emerald-500 transition-colors group"
                  >
                    <Mic className="w-5 h-5 mr-2 group-hover:text-emerald-500 text-zinc-400 transition-colors" />
                    <span className="text-sm font-medium">Estimer (Voix)</span>
                  </button>
                </>
              )}
            </div>
          </div>`;

code = code.replace(oldInputs, newInputs);

fs.writeFileSync('src/pages/RepasLibre.tsx', code);
