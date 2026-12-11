import re

with open('src/pages/PlanDuJour.tsx', 'r') as f:
    content = f.read()

target = '          </div>\n        </div>\n      </div>\n\n      {/* Request Modal */}'
replacement = """          </div>

            {supplements.length > 0 && (
              <div className="space-y-4 md:col-span-2 mt-8">
                <h4 className="font-semibold text-zinc-50 flex items-center">
                  Compléments Alimentaires
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {supplements.map(sup => (
                    <div key={sup.id} className="flex flex-col p-3 bg-zinc-950 rounded-lg border border-zinc-800">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-sm font-medium text-zinc-300">{sup.name}</span>
                        <span className="text-sm font-bold text-emerald-500">{sup.dose}</span>
                      </div>
                      {sup.kcal > 0 && <span className="text-xs text-zinc-500">{sup.kcal} kcal</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>

      {/* Request Modal */}"""

if target in content:
    with open('src/pages/PlanDuJour.tsx', 'w') as f:
        f.write(content.replace(target, replacement))
    print("Added supplements to UI")
else:
    print("Target not found")
