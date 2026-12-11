import React, { useState } from 'react';
import { useAppContext } from '../store/AppContext';
import { BloodTestList } from './blood-test/BloodTestList';
import { BloodTestUpload } from './blood-test/BloodTestUpload';
import { BloodTestDetail } from './blood-test/BloodTestDetail';
import { BloodTestCompare } from './blood-test/BloodTestCompare';

export const BloodTestAnalyzer: React.FC = () => {
  const { bloodTests } = useAppContext();
  const [view, setView] = useState<'list' | 'upload' | 'detail' | 'compare'>('list');
  const [selectedTestId, setSelectedTestId] = useState<string | null>(null);
  const [compareTestId, setCompareTestId] = useState<string | null>(null);

  const handleUploadComplete = (newTestId: string) => {
    // If there were previous tests, go to compare, otherwise detail
    const previousTests = bloodTests.filter(t => t.id !== newTestId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    if (previousTests.length > 0) {
      setCompareTestId(previousTests[0].id);
      setSelectedTestId(newTestId);
      setView('compare');
    } else {
      setSelectedTestId(newTestId);
      setView('detail');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-zinc-50">Analyses Sanguines</h2>
          <p className="text-zinc-400 mt-1">Importez et suivez vos bilans biologiques au fil du temps.</p>
        </div>
      </div>

      {view === 'list' && (
        <BloodTestList 
          onUpload={() => setView('upload')} 
          onView={(id) => { setSelectedTestId(id); setView('detail'); }} 
        />
      )}
      {view === 'upload' && (
        <BloodTestUpload 
          onBack={() => setView('list')}
          onComplete={handleUploadComplete}
        />
      )}
      {view === 'detail' && selectedTestId && (
        <BloodTestDetail 
          testId={selectedTestId}
          onBack={() => setView('list')}
        />
      )}
      {view === 'compare' && selectedTestId && compareTestId && (
        <BloodTestCompare 
          newTestId={selectedTestId}
          oldTestId={compareTestId}
          onBack={() => { setSelectedTestId(selectedTestId); setView('detail'); }}
        />
      )}
    </div>
  );
};
