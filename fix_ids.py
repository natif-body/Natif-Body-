import re

with open('src/data/defaultData.ts', 'r') as f:
    content = f.read()

content = content.replace("id: 'pmm_1'", "id: 'pmm_pasta_saumon'")
content = content.replace("id: 'pmm_5'", "id: 'pmm_fajita'")
content = content.replace("id: 'pmm_6'", "id: 'pmm_noodles'")
content = content.replace("id: 'pmm_7'", "id: 'pmm_paella'")
content = content.replace("id: 'pmm_8'", "id: 'pmm_bowl_thai'")
content = content.replace("id: 'pmm_9'", "id: 'pmm_poulet_riz'")

with open('src/data/defaultData.ts', 'w') as f:
    f.write(content)
