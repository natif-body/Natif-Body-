const fs = require('fs');
let code = fs.readFileSync('src/pages/RepasLibre.tsx', 'utf8');

if (!code.includes('const [errorMessage, setErrorMessage]')) {
  code = code.replace(
    'const [isAnalyzing, setIsAnalyzing] = useState(false);',
    'const [isAnalyzing, setIsAnalyzing] = useState(false);\n  const [errorMessage, setErrorMessage] = useState<string | null>(null);'
  );
}

code = code.replace(/alert\("Veuillez d'abord décrire votre repas ou entrer son nom dans le champ ci-dessus."\);/g, 'setErrorMessage("Veuillez d\'abord décrire votre repas ou entrer son nom dans le champ ci-dessus.");');
code = code.replace(/alert\('Une erreur est survenue lors de l\\'estimation. Veuillez réessayer.'\);/g, 'setErrorMessage("Une erreur est survenue lors de l\'estimation (vérifiez votre connexion ou réessayez plus tard).");');

const modalCode = `
      {errorMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full text-center space-y-6">
            <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-zinc-50 mb-2">Information</h3>
              <p className="text-zinc-400 text-sm">{errorMessage}</p>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-50 rounded-xl font-medium transition-colors"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
      {showDeclarePopup && (
`;

code = code.replace('{showDeclarePopup && (', modalCode);

if (!code.includes('AlertTriangle')) {
  code = code.replace('Camera,', 'Camera, AlertTriangle,');
}

fs.writeFileSync('src/pages/RepasLibre.tsx', code);
