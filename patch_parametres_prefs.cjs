const fs = require('fs');
let code = fs.readFileSync('src/pages/Parametres.tsx', 'utf8');

// Replace the right column from '<h3 className="text-sm font-bold text-zinc-50 uppercase tracking-wider">Questionnaire & Préférences</h3>' to just before '<div className="pt-6 mt-6 border-t border-zinc-800 flex justify-end">'

const startIndex = code.indexOf('<h3 className="text-sm font-bold text-zinc-50 uppercase tracking-wider">Questionnaire & Préférences</h3>');
const endIndex = code.indexOf('<div className="pt-6 mt-6 border-t border-zinc-800 flex justify-end">', startIndex);

if (startIndex !== -1 && endIndex !== -1) {
  const newSection = `<h3 className="text-sm font-bold text-zinc-50 uppercase tracking-wider">Questionnaire & Préférences</h3>
            
            {/* 1. Repas souhaités */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Repas souhaités</label>
              <div className="flex gap-4 mb-4">
                {['petit_dejeuner', 'dejeuner', 'diner'].map(meal => {
                  const label = meal === 'petit_dejeuner' ? 'Petit-déjeuner' : meal === 'dejeuner' ? 'Déjeuner' : 'Dîner';
                  const isChecked = (formData.desiredMeals || ['petit_dejeuner', 'dejeuner', 'diner']).includes(meal);
                  return (
                    <label key={meal} className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const current = formData.desiredMeals || ['petit_dejeuner', 'dejeuner', 'diner'];
                          if (e.target.checked) {
                            setFormData({...formData, desiredMeals: [...current, meal]});
                          } else {
                            setFormData({...formData, desiredMeals: current.filter(m => m !== meal)});
                          }
                        }}
                        className="rounded border-zinc-700 text-emerald-600 focus:ring-emerald-600 bg-zinc-900"
                      />
                      <span className="text-sm text-zinc-400">{label}</span>
                    </label>
                  );
                })}
              </div>
              
              <label className="block text-sm font-medium text-zinc-300 mb-1">Nombre de collations</label>
              <select 
                value={formData.snacksCount !== undefined ? formData.snacksCount : 1}
                onChange={(e) => setFormData({...formData, snacksCount: Number(e.target.value)})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="0">0</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
              </select>
            </div>

            {/* 2. Préférence alimentaire */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Vous êtes plutôt :</label>
              <select 
                value={formData.tastePreference || 'les_deux'}
                onChange={(e) => setFormData({...formData, tastePreference: e.target.value as any})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500 mb-3"
              >
                <option value="salé">Salé</option>
                <option value="sucré">Sucré</option>
                <option value="les_deux">Les deux</option>
              </select>

              <label className="block text-sm font-medium text-zinc-300 mb-1">Petit-déjeuner préféré :</label>
              <select 
                value={formData.breakfastPreference || 'salé'}
                onChange={(e) => setFormData({...formData, breakfastPreference: e.target.value as any})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="salé">Salé</option>
                <option value="sucré">Sucré</option>
                <option value="aucun">Pas de petit-déjeuner</option>
              </select>
            </div>

            {/* 3. Desserts */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Souhaitez-vous des desserts ?</label>
              <select 
                value={formData.dessertPreference || 'parfois'}
                onChange={(e) => setFormData({...formData, dessertPreference: e.target.value as any})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="oui">Oui</option>
                <option value="parfois">De temps en temps</option>
                <option value="non">Non</option>
              </select>
            </div>

            {/* 4. Organisation des repas */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">Vous préférez :</label>
              <select 
                value={formData.mealStructure || 'equilibres'}
                onChange={(e) => setFormData({...formData, mealStructure: e.target.value as any})}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="gros_repas">Gros repas, peu de collations</option>
                <option value="equilibres">Repas équilibrés sur la journée</option>
                <option value="petits_repas">Petits repas + collations</option>
              </select>
            </div>

            {/* 5. Préférences personnelles */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">Aliments préférés</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {(formData.favoriteFoods || []).map(id => {
                  const food = foods.find(item => item.id === id);
                  return (
                    <span key={id} className="bg-emerald-950/50 text-emerald-400 px-2 py-1 rounded text-xs flex items-center border border-emerald-900/50">
                      {food?.name || id}
                      <button 
                        onClick={() => setFormData({...formData, favoriteFoods: formData.favoriteFoods?.filter(i => i !== id)})}
                        className="ml-2 hover:text-emerald-300 font-bold"
                      >×</button>
                    </span>
                  );
                })}
              </div>
              <select 
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    const current = formData.favoriteFoods || [];
                    if (!current.includes(e.target.value)) {
                      setFormData({...formData, favoriteFoods: [...current, e.target.value]});
                    }
                  }
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500 mb-4"
              >
                <option value="">+ Ajouter un aliment préféré</option>
                {foods.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>

              <label className="block text-sm font-medium text-zinc-300 mb-2">Aliments non appréciés</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {(formData.dislikedFoods || []).map(id => {
                  const food = foods.find(item => item.id === id);
                  return (
                    <span key={id} className="bg-red-950/50 text-red-400 px-2 py-1 rounded text-xs flex items-center border border-red-900/50">
                      {food?.name || id}
                      <button 
                        onClick={() => setFormData({...formData, dislikedFoods: formData.dislikedFoods?.filter(i => i !== id)})}
                        className="ml-2 hover:text-red-300 font-bold"
                      >×</button>
                    </span>
                  );
                })}
              </div>
              <select 
                value=""
                onChange={(e) => {
                  if (e.target.value) {
                    const current = formData.dislikedFoods || [];
                    if (!current.includes(e.target.value)) {
                      setFormData({...formData, dislikedFoods: [...current, e.target.value]});
                    }
                  }
                }}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-zinc-50 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="">+ Ajouter un aliment non apprécié</option>
                {foods.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          </div>
        </div>
        `;

  code = code.substring(0, startIndex) + newSection + code.substring(endIndex);
  fs.writeFileSync('src/pages/Parametres.tsx', code);
  console.log('Patched Parametres.tsx');
} else {
  console.log('Failed to find start/end bounds');
}
