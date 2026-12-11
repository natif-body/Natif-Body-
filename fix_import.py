with open('src/store/AppContext.tsx', 'r') as f:
    content = f.read()

content = content.replace("DailyTracking,", "DailyTracking,\n  BloodTest,")

with open('src/store/AppContext.tsx', 'w') as f:
    f.write(content)
print("Fixed import in AppContext.tsx")
