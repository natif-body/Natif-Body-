with open('server.ts', 'r') as f:
    content = f.read()

old_json = """      let jsonStr = response.text || '{"kcal": 0}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const results = JSON.parse(jsonStr);"""

new_json = """      let jsonStr = response.text || '{"kcal": 0}';
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      // Replace literal newlines that might break JSON.parse
      jsonStr = jsonStr.replace(/\\n/g, '\\\\n'); 
      const results = JSON.parse(jsonStr);"""

content = content.replace(old_json, new_json)

with open('server.ts', 'w') as f:
    f.write(content)
print("Updated JSON parsing.")
