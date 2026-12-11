import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

popup_jsx = """
      {transcript && (
        <div className="fixed bottom-6 right-6 max-w-md bg-zinc-800 border border-emerald-900 shadow-xl rounded-xl p-4 animate-in fade-in slide-in-from-bottom-4 z-50">
          <div className="flex items-start">
            <Mic className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-zinc-50 mb-1">J'ai bien entendu :</p>
              <p className="text-sm text-zinc-300 italic whitespace-pre-line">{transcript}</p>
            </div>
          </div>
        </div>
      )}
"""

# Insert right before the final </div>
content = content.replace("    </div>\n  );\n};", popup_jsx + "    </div>\n  );\n};")

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Added popup JSX back.")
