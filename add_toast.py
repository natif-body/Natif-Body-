import re

with open('src/pages/RepasLibre.tsx', 'r') as f:
    content = f.read()

# Add a state for transcript
if 'const [transcript, setTranscript] = useState<string | null>(null);' not in content:
    content = content.replace(
        'const [isAnalyzing, setIsAnalyzing] = useState(false);',
        'const [isAnalyzing, setIsAnalyzing] = useState(false);\n  const [transcript, setTranscript] = useState<string | null>(null);'
    )

# Clear transcript on start recording
content = content.replace(
    'setIsRecording(true);',
    'setIsRecording(true);\n      setTranscript(null);'
)

# Extract transcript from API response
if 'setTranscript(data.transcript);' not in content:
    content = content.replace(
        'setEstimatedKcal(data.kcal);\n        }',
        'setEstimatedKcal(data.kcal);\n        }\n        if (data.transcript) {\n          setTranscript(data.transcript);\n          // Auto-hide transcript after 5 seconds\n          setTimeout(() => setTranscript(null), 5000);\n        }'
    )

# Add toast component in render
toast_jsx = """
      {transcript && (
        <div className="fixed bottom-6 right-6 max-w-sm bg-zinc-800 border border-emerald-900 shadow-xl rounded-xl p-4 animate-in fade-in slide-in-from-bottom-4 z-50">
          <div className="flex items-start">
            <Mic className="w-5 h-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-zinc-50 mb-1">J'ai bien entendu :</p>
              <p className="text-sm text-zinc-300 italic">"{transcript}"</p>
            </div>
          </div>
        </div>
      )}
"""
if '{transcript && (' not in content:
    content = content.replace(
        '</label>',
        '</label>' + toast_jsx
    )

with open('src/pages/RepasLibre.tsx', 'w') as f:
    f.write(content)
print("Added toast logic")
