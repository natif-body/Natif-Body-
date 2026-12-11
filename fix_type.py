with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "useState<'resume' | 'plan' | 'nutrition' | 'suivi' | 'historique' | 'messages' | 'ia'>('resume')",
    "useState<'resume' | 'plan' | 'nutrition' | 'suivi' | 'biologie' | 'historique' | 'messages' | 'ia'>('resume')"
)

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
