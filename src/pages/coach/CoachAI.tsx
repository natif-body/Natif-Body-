import React, { useState } from 'react';
import { Zap, Send, Bot } from 'lucide-react';
import { useAppContext } from '../../store/AppContext';

export const CoachAI: React.FC = () => {
  const { users } = useAppContext();
  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    {
      role: 'assistant',
      content: 'Bonjour Thomas. Je suis connecté à vos 3 clients. Que souhaitez-vous analyser aujourd\'hui ?'
    }
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    
    const newMessages = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    setInput('');
    
    // Fake AI response
    setTimeout(() => {
      setMessages([...newMessages, {
        role: 'assistant',
        content: `Analyse des données de Victor effectuée :\n\n- Poids : Stable depuis 14 jours (86.1kg)\n- Adhérence : Faible ce week-end (Extras > 1800 kcal)\n- Sommeil : Réduit (5.5h/nuit)\n\nRecommandation : Ne pas baisser les calories tout de suite. La stagnation semble liée à l'adhérence du week-end et au manque de récupération. Je suggère d'envoyer un check-in axé sur le sommeil.`
      }]);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-zinc-50 flex items-center">
          <Zap className="w-6 h-6 mr-3 text-emerald-500" />
          Assistant IA Coach
        </h2>
        <p className="text-zinc-400 mt-1">Générez des plans, analysez les check-ins et surveillez l'adhérence.</p>
      </div>

      <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col overflow-hidden">
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                msg.role === 'user' ? 'bg-zinc-100 text-zinc-900' : 'bg-zinc-950 border border-zinc-800 text-zinc-300'
              }`}>
                {msg.role === 'assistant' && (
                  <div className="flex items-center mb-2 text-emerald-500 font-bold text-sm">
                    <Bot className="w-4 h-4 mr-2" />
                    Coach IA
                  </div>
                )}
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 bg-zinc-950 border-t border-zinc-800">
          <div className="relative flex items-center">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder="Ex: Analyse les performances de Victor sur les 10 derniers jours..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-4 pr-12 py-3 text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-100 text-sm"
            />
            <button 
              onClick={handleSend}
              className="absolute right-2 p-2 text-zinc-400 hover:text-emerald-500 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
