import re

with open('src/store/AppContext.tsx', 'r') as f:
    content = f.read()

# I will find the `return {` line inside `try { const parsed = JSON.parse(saved);`
# and put the block before it.
# First let's restore the broken state.

old_broken = """        return {
          currentUser: parsed.currentUser || mockUsers[2], // Default to Victor (Client)
          
        let loadedUsers = parsed.users || mockUsers;
        const adminExists = loadedUsers.some((u: any) => u.role === 'admin');
        if (!adminExists) {
            const admin = mockUsers.find(u => u.role === 'admin');
            if (admin) loadedUsers = [admin, ...loadedUsers];
        }

          users: loadedUsers,
          alerts: parsed.alerts || mockAlerts,"""

fixed = """        let loadedUsers = parsed.users || mockUsers;
        const adminExists = loadedUsers.some((u: any) => u.role === 'admin');
        if (!adminExists) {
            const admin = mockUsers.find(u => u.role === 'admin');
            if (admin) loadedUsers = [admin, ...loadedUsers];
        }

        return {
          currentUser: parsed.currentUser || mockUsers[2], // Default to Victor (Client)
          users: loadedUsers,
          alerts: parsed.alerts || mockAlerts,"""

content = content.replace(old_broken, fixed)

with open('src/store/AppContext.tsx', 'w') as f:
    f.write(content)
