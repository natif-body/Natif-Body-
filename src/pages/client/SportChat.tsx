import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { Send, MessageSquare, Dumbbell, ShieldCheck, Clock } from 'lucide-react';

export const SportChat: React.FC = () => {
  const { currentUser, sportsMessages, addSportsMessage } = useAppContext();
  const [inputText, setInputText] = useState('');

  // Messages between this member and coach
  const userMessages = sportsMessages.filter(
    m => m.senderId === currentUser.id || m.receiverId === currentUser.id
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    addSportsMessage({
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: 'client',
      receiverId: 'coach_thomas',
      receiverName: 'Coach Thomas',
      content: inputText.trim(),
      timestamp: `${dateStr} ${timeStr}`
    });

    setInputText('');
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 font-sans h-[calc(100vh-5rem)] flex flex-col">
      
      {/* CHAT HEADER */}
      <div className="bg-zinc-900/70 border border-zinc-800 rounded-3xl p-4 sm:p-5 flex items-center justify-between mb-4 shadow-lg shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white">Coach Thomas</h2>
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Coach sportif Natif Body • Réponse sous 24h</span>
            </div>
          </div>
        </div>

        <div className="hidden sm:block text-right">
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Suivi personnalisé
          </span>
        </div>
      </div>

      {/* MESSAGES CONTAINER */}
      <div className="flex-1 overflow-y-auto bg-zinc-900/40 border border-zinc-800/80 rounded-3xl p-5 space-y-4 shadow-inner">
        {userMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-zinc-500 space-y-2">
            <MessageSquare className="w-10 h-10 stroke-1" />
            <p className="text-sm font-medium">Posez vos questions à votre coach sportif : exécution d'un mouvement, adaptations, douleurs ou motivation !</p>
          </div>
        ) : (
          userMessages.map(msg => {
            const isMe = msg.senderId === currentUser.id;
            return (
              <div 
                key={msg.id} 
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[10px] text-zinc-500 mb-1 px-1">
                  {isMe ? 'Vous' : msg.senderName} • {msg.timestamp}
                </span>
                <div 
                  className={`max-w-md rounded-2xl p-4 text-sm leading-relaxed ${
                    isMe 
                      ? 'bg-emerald-600 text-white rounded-br-xs shadow-md shadow-emerald-600/20 font-medium' 
                      : 'bg-zinc-800 border border-zinc-700/80 text-zinc-100 rounded-bl-xs'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* INPUT FORM */}
      <form onSubmit={handleSend} className="mt-4 flex gap-2 shrink-0">
        <input
          type="text"
          value={inputText}
          onChange={e => setInputText(e.target.value)}
          placeholder="Écrivez votre message à votre coach sportif..."
          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors placeholder:text-zinc-500"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-emerald-600/20 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span>Envoyer</span>
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};
