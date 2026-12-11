import re

with open('src/pages/client/ClientDashboard.tsx', 'r') as f:
    content = f.read()

macros_old = """              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Calories</p>
                <p className="text-xl font-bold text-zinc-50">{settings.baseKcal || "-"}</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Protéines</p>
                <p className="text-xl font-bold text-zinc-50">{settings.proteinTarget}g</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Glucides</p>
                <p className="text-xl font-bold text-zinc-50">~240g</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Lipides</p>
                <p className="text-xl font-bold text-zinc-50">~60g</p>
              </div>"""

macros_new = """              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Calories</p>
                <p className="text-xl font-bold text-zinc-50">{settings.baseKcal || "-"}</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Protéines</p>
                <p className="text-xl font-bold text-zinc-50">{settings.proteinTarget ? `${settings.proteinTarget}g` : "-"}</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Glucides</p>
                <p className="text-xl font-bold text-zinc-50">{settings.carbsTarget ? `${settings.carbsTarget}g` : "-"}</p>
              </div>
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-center">
                <p className="text-xs text-zinc-400 font-medium mb-1">Lipides</p>
                <p className="text-xl font-bold text-zinc-50">{settings.fatsTarget ? `${settings.fatsTarget}g` : "-"}</p>
              </div>"""

if "{settings.proteinTarget}g" in content:
    content = content.replace(macros_old, macros_new)

with open('src/pages/client/ClientDashboard.tsx', 'w') as f:
    f.write(content)
print("Updated ClientDashboard macros")
