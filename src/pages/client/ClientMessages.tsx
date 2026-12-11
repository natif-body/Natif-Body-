import React, { useState } from 'react';
import { useAppContext } from '../../store/AppContext';
import { MessageSquare, Send } from 'lucide-react';

export const ClientMessages: React.FC = () => {
  const { currentUser, messages } = useAppContext();
  const [input, setInput] = useState('');

  const myMessages = messages.filter(m => m.clientId === currentUser.id);

  const handleSend = () => {
    if (!input.trim()) return;
    // In a real app, this would dispatch to context
    console.log("Send message", input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] max-w-4xl mx-auto w-full">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-zinc-50 flex items-center">
          <MessageSquare className="w-6 h-6 mr-3 text-emerald-500" />
          Messagerie Coach
        </h2>
        <p className="text-zinc-400 mt-1">Discutez en direct avec votre coach pour toute question ou demande de modification.</p>
      </div>

      <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {myMessages.length === 0 ? (
            <p className="text-center text-zinc-500 mt-10">Aucun message pour le moment.</p>
          ) : (
            myMessages.map(msg => {
              const isMe = msg.senderId === currentUser.id;
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl p-4 ${
                    isMe ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-zinc-800 text-zinc-100 rounded-bl-none border border-zinc-700'
                  }`}>
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                    <span className={`text-[10px] mt-2 block ${isMe ? 'text-emerald-200' : 'text-zinc-500'}`}>
                      {msg.date}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 bg-zinc-950 border-t border-zinc-800">
          <div className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Écrivez votre message à Thomas..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-4 pr-12 py-3 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500 text-sm"
            />
            <button 
              onClick={handleSend}
              className="absolute right-2 p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
