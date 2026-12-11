with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    lines = f.readlines()
with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    seen = False
    for line in lines:
        if "id: 'generateur'" in line:
            if not seen:
                f.write(line)
                seen = True
        else:
            f.write(line)
