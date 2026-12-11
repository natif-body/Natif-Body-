import re

with open('src/pages/Login.tsx', 'r') as f:
    content = f.read()

content = content.replace("import { User } from '../types';", "import { User } from '../types';\nimport { mockUsers } from '../data/defaultData';")

old_admin_find = "const user = users.find(u => u.role === 'admin');"
new_admin_find = "const user = users.find(u => u.role === 'admin') || mockUsers.find(u => u.role === 'admin');"
content = content.replace(old_admin_find, new_admin_find)

old_coach_find = "const user = users.find(u => u.role === 'coach');"
new_coach_find = "const user = users.find(u => u.role === 'coach') || mockUsers.find(u => u.role === 'coach');"
content = content.replace(old_coach_find, new_coach_find)

with open('src/pages/Login.tsx', 'w') as f:
    f.write(content)
