import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

old_target = """  const targetKcal = dayType === 'Training' ? 2300 : 2067; // Approximations from prompt"""
new_target = """  const targetKcal = settings.baseKcal || 2300;"""

content = content.replace(old_target, new_target)

with open('src/pages/PlanDuJour.tsx', 'w') as f:
    f.write(content)
