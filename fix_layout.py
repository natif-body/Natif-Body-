import re

with open('src/components/Layout.tsx', 'r') as f:
    content = f.read()

# Replace adminTabs
adminTabs_old = """  const adminTabs = [
    { id: 'admin_dashboard', icon: Home, label: 'Tableau de bord Admin' },
    { id: 'admin_users', icon: Users, label: 'Utilisateurs & Coachs' },
    { id: 'admin_billing', icon: ShoppingBag, label: 'Abonnements & Licences' },
    { id: 'settings', icon: Settings, label: 'Configuration' },
  ];"""

adminTabs_new = """  const adminTabs = [
    { id: 'admin_dashboard', icon: Home, label: 'Tableau de bord Admin' },
    { id: 'foods', icon: Package, label: 'Base Aliments' },
    { id: 'settings', icon: Settings, label: 'Configuration' },
  ];"""

content = content.replace(adminTabs_old, adminTabs_new)

# Replace coachTabs
coachTabs_old = """  const coachTabs = [
    { id: 'coach_dashboard', icon: Home, label: 'Vue d\\'ensemble' },
    { id: 'clients', icon: Users, label: 'Mes Clients' },
    { id: 'coach_ia', icon: Zap, label: 'Assistant IA' },
    { id: 'foods', icon: Package, label: 'Base Aliments' },
    { id: 'settings', icon: Settings, label: 'Paramètres' },
  ];"""

coachTabs_new = """  const coachTabs = [
    { id: 'coach_dashboard', icon: Home, label: 'Vue d\\'ensemble' },
    { id: 'clients', icon: Users, label: 'Mes Clients' },
    { id: 'coach_ia', icon: Zap, label: 'Assistant IA' },
    { id: 'settings', icon: Settings, label: 'Paramètres' },
  ];"""

content = content.replace(coachTabs_old, coachTabs_new)

# Fix role logic
logic_old = """  let tabs = clientTabs;
  if (currentUser.role === 'coach' || currentUser.role === 'admin') tabs = coachTabs;
  if (currentUser.role === 'autonomous') { 
     tabs = clientTabs.filter(t => t.id !== 'client_messages');
  }"""

logic_new = """  let tabs = clientTabs;
  if (currentUser.role === 'admin') tabs = adminTabs;
  else if (currentUser.role === 'coach') tabs = coachTabs;
  else if (currentUser.role === 'autonomous') { 
     tabs = clientTabs.filter(t => t.id !== 'client_messages');
  }"""

content = content.replace(logic_old, logic_new)

with open('src/components/Layout.tsx', 'w') as f:
    f.write(content)
