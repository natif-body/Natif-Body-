import re

with open('src/components/Layout.tsx', 'r') as f:
    content = f.read()

admin_tabs = """  const adminTabs = [
    { id: 'admin_dashboard', icon: Home, label: 'Tableau de bord Admin' },
    { id: 'foods', icon: Package, label: 'Base Aliments' },
    { id: 'settings', icon: Settings, label: 'Configuration' },
  ];

"""

content = content.replace(admin_tabs, "")

coach_tabs_old = """  const coachTabs = [
    { id: 'coach_dashboard', icon: Home, label: 'Vue d\\'ensemble' },
    { id: 'clients', icon: Users, label: 'Mes Clients' },
    { id: 'coach_ia', icon: Zap, label: 'Assistant IA' },
    { id: 'settings', icon: Settings, label: 'Paramètres' },
  ];"""

coach_tabs_new = """  const coachTabs = [
    { id: 'coach_dashboard', icon: Home, label: 'Vue d\\'ensemble' },
    { id: 'clients', icon: Users, label: 'Mes Clients' },
    { id: 'foods', icon: Package, label: 'Base Aliments' },
    { id: 'coach_ia', icon: Zap, label: 'Assistant IA' },
    { id: 'settings', icon: Settings, label: 'Paramètres' },
  ];"""
content = content.replace(coach_tabs_old, coach_tabs_new)

role_logic_old = """  let tabs = clientTabs;
  if (currentUser.role === 'admin') tabs = adminTabs; else if (currentUser.role === 'coach') tabs = coachTabs;
  if (currentUser.role === 'autonomous') {"""

role_logic_new = """  let tabs = clientTabs;
  if (currentUser.role === 'admin' || currentUser.role === 'coach') tabs = coachTabs;
  if (currentUser.role === 'autonomous') {"""
content = content.replace(role_logic_old, role_logic_new)

with open('src/components/Layout.tsx', 'w') as f:
    f.write(content)
