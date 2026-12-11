import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("if (user.role === 'admin') setActiveTab('admin_dashboard');", "if (user.role === 'admin') setActiveTab('coach_dashboard');")
content = content.replace("case 'admin_dashboard': return <AdminDashboard />;", "")
content = content.replace("import { AdminDashboard } from './pages/admin/AdminDashboard';", "")

with open('src/App.tsx', 'w') as f:
    f.write(content)
