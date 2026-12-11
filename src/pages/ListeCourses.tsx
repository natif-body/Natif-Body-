import React from 'react';
import { useAppContext } from '../store/AppContext';
import { ShoppingBag, Store, Pill, UtensilsCrossed, CheckCircle2 } from 'lucide-react';
import { getVisualMeasure } from '../lib/measurements';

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

  // Supplements
  const allowedSups = settings.allowedSupplementIds || [];
  allowedSups.forEach(sId => { 
     if (!supQuantities[sId]) {
         supQuantities[sId] = 7;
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
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-zinc-50 tracking-tight">Liste de Courses</h2>
          <p className="text-zinc-400 mt-2 font-medium">Volumes estimés pour 1 semaine complète ({tDays} Trainings, {rDays} Repos).</p>
        </div>
      </div>

      <div className="space-y-8">
        
        {/* GROUPED FOODS BY SHOP */}
        {Object.entries(groupedFoods).map(([shop, families]) => (
          <div key={shop} className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-blue-500/30 transition-colors">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            
            <h3 className="text-xl font-bold text-zinc-100 mb-8 flex items-center gap-3 relative z-10">
              <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
              {shop}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
              {Object.entries(families).map(([family, items]) => (
                <div key={family} className="space-y-4">
                  <h4 className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest flex items-center mb-3">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-2 text-zinc-600" /> {family}
                  </h4>
                  <ul className="space-y-3">
                    {items.map(item => {
                      const unit = item.unit === 'portion' ? 'portion(s)' : (item.unit === '100g' ? 'g' : (item.unit === '100ml' ? 'ml' : item.unit));
                      const roundedQty = Math.round(item.qty);
                      const measure = getVisualMeasure(item.name, roundedQty, item.unit, family);
                      return (
                        <li key={item.id} className="flex justify-between items-center gap-3 py-3 bg-zinc-950 px-5 rounded-2xl border border-zinc-800/80 hover:border-zinc-700 transition-colors">
                          <div className="flex flex-col min-w-0">
                            <span className="text-zinc-100 font-bold">{item.name}</span>
                            {item.brand && <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 mt-0.5">{item.brand}</span>}
                            {measure && <span className="text-xs text-emerald-400/80 font-medium mt-0.5">{measure}</span>}
                          </div>
                          <span className="font-black text-blue-400 bg-blue-500/10 px-3 py-1.5 rounded-lg shrink-0">{roundedQty} {unit}</span>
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
           <div className="bg-zinc-900/40 border border-zinc-800/60 border-dashed rounded-3xl p-12 text-center">
             <ShoppingBag className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
             <p className="text-zinc-500 font-medium text-lg">Votre liste de courses est vide.</p>
             <p className="text-zinc-600 text-sm mt-2">Veuillez configurer votre plan alimentaire en détail d'abord.</p>
           </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* PREP MY MEAL */}
          {Object.keys(pmmQuantities).length > 0 && (
            <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
              
              <h3 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-3 relative z-10">
                <div className="w-2 h-6 bg-emerald-500 rounded-full"></div>
                Prep My Meal
              </h3>
              
              <ul className="space-y-3 relative z-10">
                {Object.entries(pmmQuantities).map(([pmmId, qty]) => {
                  const p = prepMyMeals.find(x => x.id === pmmId);
                  if (!p) return null;
                  return (
                    <li key={pmmId} className="flex justify-between items-center py-3 bg-zinc-950 px-5 rounded-2xl border border-zinc-800/80 hover:border-zinc-700 transition-colors">
                      <span className="text-zinc-100 font-bold">{p.name}</span>
                      <span className="font-black text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg">{Math.round(qty)} g</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* COMPLEMENTS */}
          {Object.keys(supQuantities).length > 0 && (
            <div className="bg-zinc-900/40 p-6 lg:p-8 rounded-3xl border border-zinc-800/60 shadow-sm relative overflow-hidden group hover:border-purple-500/30 transition-colors">
              <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-bl-full -mr-12 -mt-12 transition-transform group-hover:scale-110"></div>
              
              <h3 className="text-xl font-bold text-zinc-100 mb-6 flex items-center gap-3 relative z-10">
                <div className="w-2 h-6 bg-purple-500 rounded-full"></div>
                Compléments Sportifs
              </h3>
              
              <ul className="space-y-3 relative z-10">
                {Object.entries(supQuantities).map(([supId, qty]) => {
                  const s = supplements.find(x => x.id === supId);
                  if (!s) return null;
                  return (
                    <li key={supId} className="flex justify-between items-center py-3 bg-zinc-950 px-5 rounded-2xl border border-zinc-800/80 hover:border-zinc-700 transition-colors">
                      <div className="flex flex-col">
                        <span className="text-zinc-100 font-bold">{s.name}</span>
                        <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 mt-0.5">{s.dose} / prise</span>
                      </div>
                      <span className="font-black text-purple-400 bg-purple-500/10 px-3 py-1.5 rounded-lg">{qty} prises / sem</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
