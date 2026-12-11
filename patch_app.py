import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Add import
content = content.replace("import { CoachDashboard } from './pages/coach/CoachDashboard';", "import { CoachDashboard } from './pages/coach/CoachDashboard';\nimport { ClientList } from './pages/coach/ClientList';")

# Replace routing
old_route = "case 'clients': return <CoachDashboard onSelectClient={handleSelectClient} />; // Temporarily reuse dashboard for client list"
new_route = "case 'clients': return <ClientList onSelectClient={handleSelectClient} />;"
content = content.replace(old_route, new_route)

with open('src/App.tsx', 'w') as f:
    f.write(content)
