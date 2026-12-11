const fs = require('fs');

const replacement = `import React from 'react';
import { useAppContext } from '../store/AppContext';
import { ShoppingBag } from 'lucide-react';

export const ListeCourses: React.FC = () => {
  const { mealPlans, currentUser, settings: globalSettings, foods, prepMyMeals } = useAppContext();
  const settings = currentUser.settings || globalSettings;

  const tDays = settings.trainingDaysPerWeek;
  const rDays = 7 - tDays;
  
  const trainingPlan = mealPlans.find(m => m.clientId === currentUser.id && m.dayType === 'Training');
  const restPlan = mealPlans.find(m => m.clientId === currentUser.id && m.dayType === 'Repos');

  // Aggregate foods and pmms
  const foodQuantities: Record<string, number> = {};
  const pmmQuantities: Record<string, number> = {};
  
  const addMeals = (plan: any, days: number) => {
    if (!plan || !plan.isCustom || !plan.customMeals) return;
    plan.customMeals.forEach((meal: any) => {
      meal.items.forEach((item: any) => {
        foodQuantities[item.foodId] = (foodQuantities[item.foodId] || 0) + (item.quantity * days);
      });
      meal.pmms.forEach((pmm: any) => {
        pmmQuantities[pmm.id] = (pmmQuantities[pmm.id] || 0) + (pmm.quantity * days);
      });
    });
  };
  
  addMeals(trainingPlan, tDays);
  addMeals(restPlan, rDays);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-50">Liste de Courses</h2>
        <p className="text-zinc-400 mt-1">Estimation pour une semaine complète ({tDays} trainings, {rDays} repos).</p>
      </div>

      <div className="bg-zinc-900 p-6 rounded-2xl shadow-sm border border-zinc-800">
        <h3 className="text-lg font-bold text-zinc-50 mb-4 flex items-center">
          <ShoppingBag className="w-5 h-5 mr-2" /> À acheter cette semaine
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h4 className="font-semibold text-emerald-400 mb-3 border-b border-zinc-800 pb-2">Aliments</h4>
            <ul className="space-y-2 text-zinc-300">
              {Object.entries(foodQuantities).map(([foodId, qty]) => {
                const f = foods.find(x => x.id === foodId);
                if (!f) return null;
                const unit = f.unit === 'portion' ? 'portion(s)' : (f.unit === '100g' ? 'g' : 'ml');
                return (
                  <li key={foodId} className="flex justify-between items-center py-1">
                    <span>{f.name}</span>
                    <span className="font-bold text-zinc-50">{Math.round(qty)} {unit}</span>
                  </li>
                );
              })}
              {Object.keys(foodQuantities).length === 0 && (
                <li className="text-zinc-500 italic">Aucun aliment (le plan doit être configuré)</li>
              )}
            </ul>
          </div>

          {Object.keys(pmmQuantities).length > 0 && (
            <div>
              <h4 className="font-semibold text-orange-400 mb-3 border-b border-zinc-800 pb-2">Plats Prep My Meal</h4>
              <ul className="space-y-2 text-zinc-300">
                {Object.entries(pmmQuantities).map(([pmmId, qty]) => {
                  const p = prepMyMeals.find(x => x.id === pmmId);
                  if (!p) return null;
                  return (
                    <li key={pmmId} className="flex justify-between items-center py-1">
                      <span>{p.name}</span>
                      <span className="font-bold text-zinc-50">{Math.round(qty)} g</span>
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
`;

fs.writeFileSync('src/pages/ListeCourses.tsx', replacement);
