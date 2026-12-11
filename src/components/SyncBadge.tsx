import React from 'react';
import type { SyncStatus } from '../lib/firebaseSync';

const LABELS: Record<Exclude<SyncStatus, 'disabled'>, { text: string; color: string }> = {
  connecting: { text: 'Connexion…', color: 'bg-zinc-500' },
  synced: { text: 'Sauvegardé', color: 'bg-emerald-500' },
  saving: { text: 'Sauvegarde…', color: 'bg-amber-400' },
  error: { text: 'Hors ligne', color: 'bg-red-500' },
};

/** Petit indicateur de l'état de la sauvegarde en ligne (Firebase). */
export const SyncBadge: React.FC<{ status: SyncStatus }> = ({ status }) => {
  if (status === 'disabled') return null;
  const { text, color } = LABELS[status];
  return (
    <div
      className="fixed bottom-3 right-3 z-[9999] flex items-center gap-2 rounded-full bg-zinc-900/90 px-3 py-1 text-xs text-zinc-300 shadow border border-zinc-800 pointer-events-none"
      title="Synchronisation avec la base de données"
    >
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {text}
    </div>
  );
};
