import fs from 'fs';

let code = fs.readFileSync('src/pages/RepasLibre.tsx', 'utf8');

// 1. Remove unnecessary imports
code = code.replace("import { Utensils, AlertTriangle, Mic, Square, Loader2, Send, Wand2 } from 'lucide-react';", "import { Utensils, AlertTriangle, Loader2, Send, Wand2 } from 'lucide-react';");
code = code.replace("import React, { useState, useRef } from 'react';", "import React, { useState } from 'react';");

// 2. Remove states related to recording
code = code.replace(/const \[isRecording, setIsRecording\] = useState\(false\);\n/, "");
code = code.replace(/const \[isAnalyzingText, setIsAnalyzingText\] = useState\(false\);\n/, "");
code = code.replace(/const mediaRecorderRef = useRef<MediaRecorder \| null>\(null\);\n/, "");
code = code.replace(/const audioChunksRef = useRef<Blob\[\]>\(\[\]\);\n/, "");

// 3. Rename `isAnalyzingText` to `isAnalyzing` in estimateFromText
code = code.replace(/setIsAnalyzingText/g, "setIsAnalyzing");

// 4. Remove `startRecording`, `stopRecording`, and `processAudio`
const startRecordingIndex = code.indexOf("const startRecording = async () => {");
const processAudioEndIndex = code.indexOf("  const currentBudget = budgetRestant;"); 

if (startRecordingIndex !== -1 && processAudioEndIndex !== -1) {
  code = code.substring(0, startRecordingIndex) + code.substring(processAudioEndIndex);
}

// 5. Fix the UI controls block (where buttons are)
const oldUIBlock = `{isAnalyzing || isAnalyzingText ? (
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
              )}`;

const newUIBlock = `{isAnalyzing ? (
                <div className="flex items-center text-emerald-500 bg-emerald-950/30 px-4 py-2 rounded-xl border border-emerald-900/50">
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  <span className="text-sm font-medium">Analyse en cours...</span>
                </div>
              ) : (
                <button 
                  onClick={estimateFromText}
                  className="flex items-center text-zinc-300 bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800 hover:border-emerald-500 hover:text-emerald-500 transition-colors group shadow-sm"
                >
                  <Wand2 className="w-5 h-5 mr-2 group-hover:text-emerald-500 text-zinc-400 transition-colors" />
                  <span className="text-sm font-medium">Estimer avec l'IA</span>
                </button>
              )}`;

code = code.replace(oldUIBlock, newUIBlock);

// Replace Mic icon in transcript with Wand2
code = code.replace(/<Mic className="w-5 h-5 text-emerald-500 mr-3 mt-0\.5 flex-shrink-0" \/>/g, '<Wand2 className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />');
code = code.replace("J'ai bien entendu :", "Estimation IA :");

// Update the input placeholder
code = code.replace('placeholder="Décrivez votre repas ou entrez son nom (ex: 1 pizza 4 fromages avec un dessert)..."', 'placeholder="Décrivez votre repas (ex: 1 pizza 4 fromages avec un tiramisu)..."');

fs.writeFileSync('src/pages/RepasLibre.tsx', code);

console.log("Cleanup complete!");
