with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace(
    "if (user.role === 'admin' || user.role === 'coach') setActiveTab('coach_dashboard');",
    "if (user.role === 'admin') setActiveTab('admin_dashboard');\n      else if (user.role === 'coach') setActiveTab('coach_dashboard');"
)

with open('src/App.tsx', 'w') as f:
    f.write(content)
