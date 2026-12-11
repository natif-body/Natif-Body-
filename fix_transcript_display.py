import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

# Remove the timeout
timeout_old = """        if (data.transcript) {
          setTranscript(data.transcript);
          // Auto-hide transcript after 5 seconds
          setTimeout(() => setTranscript(null), 5000);
        }"""
timeout_new = """        if (data.transcript) {
          setTranscript(data.transcript);
        }"""
content = content.replace(timeout_old, timeout_new)

# Change the display of transcript from a fixed bottom notification to an inline element below the input
ui_old = """      {transcript && (
        <div className="fixed bottom-6 right-6 max-w-sm bg-zinc-800 border border-emerald-900 shadow-xl rounded-xl p-4 animate-in fade-in slide-in-from-bottom-4 z-50">
          <div className="flex items-start">
            <Mic className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-zinc-50 mb-1">J'ai bien entendu :</p>
              <p className="text-sm text-zinc-300 italic">"{transcript}"</p>
            </div>
          </div>
        </div>
      )}"""

ui_new = """"""

content = content.replace(ui_old, ui_new)

# Add it below the inputs
input_old = """                <button 
                  onClick={startRecording}
                  className="flex items-center text-zinc-300 bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800 hover:border-emerald-500 hover:text-emerald-500 transition-colors group"
                >
                  <Mic className="w-5 h-5 mr-2 group-hover:text-emerald-500 text-zinc-400 transition-colors" />
                  <span className="text-sm font-medium">Estimer par la voix (IA)</span>
                </button>
              )}
            </div>
          </div>"""

input_new = """                <button 
                  onClick={startRecording}
                  className="flex items-center text-zinc-300 bg-zinc-950 px-4 py-2 rounded-xl border border-zinc-800 hover:border-emerald-500 hover:text-emerald-500 transition-colors group"
                >
                  <Mic className="w-5 h-5 mr-2 group-hover:text-emerald-500 text-zinc-400 transition-colors" />
                  <span className="text-sm font-medium">Estimer par la voix (IA)</span>
                </button>
              )}
            </div>
          </div>
          {transcript && (
            <div className="mt-6 bg-zinc-800/50 border border-zinc-700/50 rounded-xl p-4 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-start">
                <Mic className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-bold text-zinc-50 mb-2">Détail de l'estimation :</p>
                  <p className="text-sm text-zinc-300 italic whitespace-pre-line">"{transcript}"</p>
                </div>
              </div>
            </div>
          )}"""

content = content.replace(input_old, input_new)

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Updated RepasLibre UI for transcript")
