import json

with open('tsconfig.json', 'r') as f:
    data = json.load(f)

data['include'] = ["src", "server.ts"]
data['exclude'] = ["dist", "node_modules"]

with open('tsconfig.json', 'w') as f:
    json.dump(data, f, indent=2)
