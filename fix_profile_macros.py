import re

with open('src/pages/coach/ClientProfile.tsx', 'r') as f:
    content = f.read()

# Remove the "Saisir manuellement" button
saisir_old = """                          {(!settings.baseKcal || settings.baseKcal === 0) && (
                            <button
                              onClick={() => updateSettings({ baseKcal: 2000, proteinTarget: 150, carbsTarget: 200, fatsTarget: 65 })}
                              className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium rounded-lg text-sm transition-colors whitespace-nowrap"
                            >
                              Saisir manuellement
                            </button>
                          )}"""
content = content.replace(saisir_old, "")

# Remove the conditional rendering around the grid
grid_old = """                    {(settings.baseKcal && settings.baseKcal > 0) ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-zinc-800">"""
grid_new = """                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-zinc-800">"""
content = content.replace(grid_old, grid_new)

content = content.replace("""                      </div>
                    ) : null}""", """                      </div>""")

with open('src/pages/coach/ClientProfile.tsx', 'w') as f:
    f.write(content)
print("Updated ClientProfile.tsx to always show macros inputs")
