const fs = require('fs');

const content = `import React from 'react';
import { useAppContext } from '../store/AppContext';
import { ShoppingBag, Store, Package, Pill, UtensilsCrossed } from 'lucide-react';

export const ListeCourses: React.FC = () => {
  const { mealPlans, currentUser, settings: globalSettings, foods, prepMyMeals, supplements } = useAppContext();
  const settings = currentUser.settings || globalSettings;
  const tDays = settings.trainingDaysPerWeek || 0;
  const rDays = 7 - tDays;
  
  const trainingPlan = mealPlans.find(m => m.clientId === currentUser.id && m.dayType === 'Training');
  const restPlan = mealPlans.find(m => m.clientId === currentUser.id && m.dayType === 'Repos');

  // Quantities
  const foodQuantities: Record<string, number> = {};
  const pmmQuantities: Record<string, number> = {};
  const supQuantities: Record<string, number> = {};
  
  const addMeals = (plan: any, days: number) => {
    if (!plan || !plan.isCustom || !plan.customMeals) return;
    plan.customMeals.forEach((meal: any) => {
      if (meal.items) {
        meal.items.forEach((item: any) => {
          foodQuantities[item.foodId] = (foodQuantities[item.foodId] || 0) + (item.quantity * days);
        });
      }
      if (meal.pmms) {
        meal.pmms.forEach((pmm: any) => {
          pmmQuantities[pmm.id] = (pmmQuantities[pmm.id] || 0) + (pmm.quantity * days);
        });
      }
      if (meal.sups) {
         meal.sups.forEach((sup: any) => {
           supQuantities[sup.id] = (supQuantities[sup.id] || 0) + (sup.quantity * days);
         });
      }
    });
  };
  
  addMeals(trainingPlan, tDays);
  addMeals(restPlan, rDays);

  // But what if the generator didn't save supplements in customMeals? 
  // Let's also include all allowed supplements just to be safe if they are globally activated.
  const allowedSups = settings.allowedSupplementIds || [];
  allowedSups.forEach(sId => {
     if (!supQuantities[sId]) {
         supQuantities[sId] = 7; // 1 dose per day roughly if just listed
     }
  });

  // Group foods by Shop > Family
  const groupedFoods: Record<string, Record<string, any[]>> = {};

  Object.entries(foodQuantities).forEach(([foodId, qty]) => {
    const f = foods.find(x => x.id === foodId);
    if (!f) return;
    const shop = f.shop || 'Général';
    const family = f.family || 'Autres';
    
    if (!groupedFoods[shop]) groupedFoods[shop] = {};
    if (!groupedFoods[shop][family]) groupedFoods[shop][family] = [];
    
    groupedFoods[shop][family].push({
        id: f.id,
        name: f.name,
        brand: f.brand,
        shop: f.shop,
        unit: f.unit,
        qty: qty
    });
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-zinc-50">Liste de Courses</h2>
        <p className="text-zinc-400 mt-1">Estimation pour une semaine complète ({tDays} trainings, {rDays} repos).</p>
      </div>

      <div className="space-y-8">
        
        {/* GROUPED FOODS BY SHOP */}
        {Object.entries(groupedFoods).map(([shop, families]) => (
          <div key={shop} className="bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-800">
            <h3 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-2">
              <Store className="w-5 h-5 text-blue-400" />
              {shop}
            </h3>
            
            <div className="space-y-6">
              {Object.entries(families).map(([family, items]) => (
                <div key={family} className="pl-2 border-l-2 border-zinc-800">
                  <h4 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-3 pl-3">
                    {family}
                  </h4>
                  <ul className="space-y-2 pl-3">
                    {items.map(item => {
                      const unit = item.unit === 'portion' ? 'portion(s)' : (item.unit === '100g' ? 'g' : (item.unit === '100ml' ? 'ml' : item.unit));
                      return (
                        <li key={item.id} className="flex justify-between items-center py-2 bg-zinc-950/50 px-4 rounded-lg">
                          <div className="flex flex-col">
                            <span className="text-zinc-100 font-medium">{item.name}</span>
                            {item.brand && <span className="text-zinc-500 text-xs">{item.brand}</span>}
                          </div>
                          <span className="font-bold text-zinc-300">{Math.round(item.qty)} {unit}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {Object.keys(groupedFoods).length === 0 && Object.keys(pmmQuantities).length === 0 && (
           <p className="text-zinc-500 italic">Aucun aliment dans la liste de courses. Le plan doit être configuré.</p>
        )}

        {/* PREP MY MEAL */}
        {Object.keys(pmmQuantities).length > 0 && (
          <div className="bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-800">
             <h3 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-emerald-400" />
                Prep My Meal
              </h3>
              <ul className="space-y-2">
                {Object.entries(pmmQuantities).map(([pmmId, qty]) => {
                  const p = prepMyMeals.find(x => x.id === pmmId);
                  if (!p) return null;
                  return (
                    <li key={pmmId} className="flex justify-between items-center py-2 bg-zinc-950/50 px-4 rounded-lg">
                      <span className="text-zinc-100 font-medium">{p.name}</span>
                      <span className="font-bold text-zinc-300">{Math.round(qty)} g</span>
                    </li>
                  );
                })}
              </ul>
          </div>
        )}

        {/* COMPLEMENTS */}
        {Object.keys(supQuantities).length > 0 && (
          <div className="bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-800">
             <h3 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-2">
                <Pill className="w-5 h-5 text-purple-400" />
                Compléments
              </h3>
              <ul className="space-y-2">
                {Object.entries(supQuantities).map(([supId, qty]) => {
                  const s = supplements.find(x => x.id === supId);
                  if (!s) return null;
                  return (
                    <li key={supId} className="flex justify-between items-center py-2 bg-zinc-950/50 px-4 rounded-lg">
                      <div className="flex flex-col">
                        <span className="text-zinc-100 font-medium">{s.name}</span>
                        <span className="text-zinc-500 text-xs">{s.dose} / prise</span>
                      </div>
                      <span className="font-bold text-zinc-300">{qty} prises / sem.</span>
                    </li>
                  );
                })}
              </ul>
          </div>
        )}
      </div>
    </div>
  );
};
`

fs.writeFileSync('src/pages/ListeCourses.tsx', content);
console.log('Successfully wrote ListeCourses.tsx');
