import React, { useMemo } from 'react';
import { useAppContext } from '../../store/AppContext';
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { BloodTestMarker } from '../../types';

interface Props {
  newTestId: string;
  oldTestId: string;
  onBack: () => void;
}

export const BloodTestCompare: React.FC<Props> = ({ newTestId, oldTestId, onBack }) => {
  const { bloodTests } = useAppContext();
  
  const newTest = bloodTests.find(t => t.id === newTestId);
  const oldTest = bloodTests.find(t => t.id === oldTestId);

  if (!newTest || !oldTest) return null;

  const comparison = useMemo(() => {
    const result: {
      name: string;
      unit: string;
      oldVal: number | string | null;
      newVal: number | string;
      diff: number | null;
      trend: 'up' | 'down' | 'flat' | 'unknown';
    }[] = [];

    newTest.markers.forEach(newMarker => {
      const oldMarker = oldTest.markers.find(m => m.name.toLowerCase() === newMarker.name.toLowerCase());
      
      const newValNum = parseFloat(newMarker.value.toString().replace(',', '.'));
      const oldValNum = oldMarker ? parseFloat(oldMarker.value.toString().replace(',', '.')) : null;

      let trend: 'up' | 'down' | 'flat' | 'unknown' = 'unknown';
      let diff: number | null = null;

      if (!isNaN(newValNum) && oldValNum !== null && !isNaN(oldValNum)) {
        diff = newValNum - oldValNum;
        if (diff > 0) trend = 'up';
        else if (diff < 0) trend = 'down';
        else trend = 'flat';
      }

      result.push({
        name: newMarker.name,
        unit: newMarker.unit,
        oldVal: oldMarker ? oldMarker.value : 'N/A',
        newVal: newMarker.value,
        diff,
        trend
      });
    });

    return result;
  }, [newTest, oldTest]);

  return (
    <div className="space-y-6">
      <button 
        onClick={onBack}
        className="text-zinc-400 hover:text-zinc-50 flex items-center text-sm transition-colors"
      >
        <ArrowLeft className="w-4 h-4 mr-1" />
        Aller au détail
      </button>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-xl font-bold text-zinc-50 mb-1">Évolution des marqueurs</h3>
        <p className="text-zinc-400 text-sm mb-6">Comparaison entre {oldTest.date || 'l\'ancienne'} et {newTest.date || 'la nouvelle'}</p>

        <div className="border border-zinc-800/80 rounded-xl overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-950 text-zinc-400">
              <tr>
                <th className="px-4 py-3 font-medium">Marqueur</th>
                <th className="px-4 py-3 font-medium">Précédent</th>
                <th className="px-4 py-3 font-medium">Nouveau</th>
                <th className="px-4 py-3 font-medium text-right">Tendance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50 text-zinc-300">
              {comparison.map((item, idx) => (
                <tr key={idx} className="bg-zinc-900 hover:bg-zinc-800/30 transition-colors">
                  <td className="px-4 py-3 font-medium text-zinc-100">{item.name}</td>
                  <td className="px-4 py-3 text-zinc-400">{item.oldVal} <span className="text-xs">{item.unit}</span></td>
                  <td className="px-4 py-3 text-zinc-100">{item.newVal} <span className="text-xs">{item.unit}</span></td>
                  <td className="px-4 py-3 flex justify-end">
                    {item.trend === 'up' && (
                      <span className="flex items-center text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-md text-xs font-medium">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {item.diff && `+${item.diff.toFixed(1)}`}
                      </span>
                    )}
                    {item.trend === 'down' && (
                      <span className="flex items-center text-blue-400 bg-blue-400/10 px-2 py-1 rounded-md text-xs font-medium">
                        <TrendingDown className="w-3 h-3 mr-1" />
                        {item.diff && `${item.diff.toFixed(1)}`}
                      </span>
                    )}
                    {item.trend === 'flat' && (
                      <span className="flex items-center text-zinc-400 bg-zinc-800 px-2 py-1 rounded-md text-xs font-medium">
                        <Minus className="w-3 h-3 mr-1" />
                        Stable
                      </span>
                    )}
                    {item.trend === 'unknown' && (
                      <span className="text-zinc-500 text-xs">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button 
            onClick={onBack}
            className="bg-emerald-500 text-zinc-950 px-6 py-2 rounded-xl font-bold hover:bg-emerald-400 transition-colors"
          >
            Voir l'analyse complète
          </button>
        </div>
      </div>
    </div>
  );
};
