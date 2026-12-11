import React, { useMemo } from 'react';
import { useAppContext } from '../../store/AppContext';
import { Plus, FileText, ChevronRight, Activity, AlertTriangle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props {
  onUpload: () => void;
  onView: (id: string) => void;
}

export const BloodTestList: React.FC<Props> = ({ onUpload, onView }) => {
  const { bloodTests } = useAppContext();

  const sortedTests = useMemo(() => {
    return [...bloodTests].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [bloodTests]);

  // Chart data extraction (focus on Vit D and Ferritin as examples)
  const chartData = useMemo(() => {
    const data: any[] = [];
    const reversed = [...sortedTests].reverse();
    reversed.forEach(test => {
      const vitD = test.markers.find(m => m.name.toLowerCase().includes('vitamine d'));
      const ferritine = test.markers.find(m => m.name.toLowerCase().includes('ferritine'));
      
      data.push({
        name: test.date || 'Inconnue',
        vitD: vitD ? parseFloat(vitD.value.toString().replace(',', '.')) : null,
        ferritine: ferritine ? parseFloat(ferritine.value.toString().replace(',', '.')) : null,
      });
    });
    return data;
  }, [sortedTests]);

  const hasChartData = chartData.some(d => d.vitD !== null || d.ferritine !== null);

  if (bloodTests.length === 0) {
    return (
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-12 text-center flex flex-col items-center">
        <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mb-4">
          <Activity className="w-8 h-8 text-emerald-500" />
        </div>
        <h3 className="text-xl font-bold text-zinc-50 mb-2">Aucune analyse</h3>
        <p className="text-zinc-400 mb-6 max-w-md">
          Importez vos résultats de prise de sang (PDF, photo) pour suivre l'évolution de vos biomarqueurs et obtenir une analyse détaillée.
        </p>
        <button 
          onClick={onUpload}
          className="bg-emerald-500 text-zinc-950 px-6 py-3 rounded-xl font-bold hover:bg-emerald-400 transition-colors flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          Importer mon analyse de sang
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-zinc-50">Historique des analyses</h3>
        <button 
          onClick={onUpload}
          className="bg-emerald-500 text-zinc-950 px-4 py-2 rounded-xl font-bold hover:bg-emerald-400 transition-colors flex items-center text-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nouvel import
        </button>
      </div>

      {hasChartData && chartData.length > 1 && (
        <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
          <h4 className="text-zinc-50 font-medium mb-6">Évolution des marqueurs clés</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis yAxisId="right" orientation="right" stroke="#a1a1aa" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#f4f4f5' }}
                  itemStyle={{ color: '#f4f4f5' }}
                />
                <Legend />
                <Line yAxisId="left" type="monotone" name="Vitamine D" dataKey="vitD" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} connectNulls />
                <Line yAxisId="right" type="monotone" name="Ferritine" dataKey="ferritine" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {sortedTests.map((test) => {
          const warnings = test.markers.filter(m => m.status === 'bas' || m.status === 'haut' || m.status === 'à surveiller');
          return (
            <div 
              key={test.id} 
              onClick={() => onView(test.id)}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-emerald-500/50 transition-colors cursor-pointer group flex items-center justify-between"
            >
              <div className="flex items-center">
                <div className="w-12 h-12 bg-zinc-800 rounded-lg flex items-center justify-center mr-4 group-hover:bg-zinc-800 transition-colors">
                  <FileText className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <h4 className="text-zinc-50 font-bold">Analyse du {test.date || 'Date inconnue'}</h4>
                  <div className="flex items-center text-sm mt-1">
                    <span className="text-zinc-400">{test.markers.length} marqueurs analysés</span>
                    {warnings.length > 0 && (
                      <>
                        <span className="mx-2 text-zinc-700">•</span>
                        <span className="text-amber-500 flex items-center">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          {warnings.length} à surveiller
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-zinc-600 group-hover:text-emerald-500 transition-colors" />
            </div>
          );
        })}
      </div>
    </div>
  );
};
