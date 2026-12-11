import re

with open('src/store/AppContext.tsx', 'r') as f:
    content = f.read()

content = content.replace("updateSupplement: (id: string, supplement: Partial<Supplement>) => void;", "updateSupplement: (id: string, supplement: Partial<Supplement>) => void;\n  deleteSupplement: (id: string) => void;")

delete_func = """  const addSupplement = (supplement: Supplement) => setState(prev => ({ ...prev, supplements: [...prev.supplements, supplement] }));
  const deleteSupplement = (id: string) => setState(prev => ({ ...prev, supplements: prev.supplements.filter(s => s.id !== id) }));"""
content = content.replace("  const addSupplement = (supplement: Supplement) => setState(prev => ({ ...prev, supplements: [...prev.supplements, supplement] }));", delete_func)

content = content.replace("      updateSupplement,", "      updateSupplement,\n      deleteSupplement,")

with open('src/store/AppContext.tsx', 'w') as f:
    f.write(content)
