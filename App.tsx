
import React, { useState } from 'react';
import { ChatInterface } from './components/ChatInterface';
import { PlanGenerator } from './components/PlanGenerator';
import { VoiceAgent } from './components/VoiceAgent';
import { MessageSquare, FileText, Mic, BrainCircuit, ArrowRight, UserCircle } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'plan' | 'voice'>('chat');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      setIsAuthenticated(true);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
          <div className="bg-purple-600 p-8 text-center">
            <div className="inline-flex bg-white/20 p-4 rounded-full mb-4">
              <BrainCircuit className="text-white w-12 h-12" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Explorando Mentes</h1>
            <p className="text-purple-100">Asistente Psicopedagógico Inteligente</p>
          </div>
          
          <div className="p-8">
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-2">
                  ¿Cómo te llamas?
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserCircle className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    id="username"
                    required
                    className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition-colors"
                    placeholder="Ingresa tu nombre"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>
              
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 transition-all font-medium text-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                Ingresar
                <ArrowRight size={20} />
              </button>
            </form>
            
            <p className="mt-6 text-xs text-center text-slate-400">
              Acceso seguro a herramientas de planificación y asistencia educativa.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <nav className="md:w-64 bg-white border-r border-slate-200 p-4 flex flex-col gap-2">
        <div className="flex items-center gap-2 px-2 py-4 mb-4">
          <div className="bg-purple-600 p-2 rounded-lg text-white">
            <BrainCircuit size={24} />
          </div>
          <div>
            <h1 className="font-bold text-slate-800 leading-tight">Explorando<br/>Mentes AI</h1>
          </div>
        </div>

        <div className="px-2 mb-6">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Bienvenido/a</p>
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <UserCircle size={18} className="text-purple-500" />
            <span className="truncate">{username}</span>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('chat')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'chat' 
              ? 'bg-blue-50 text-blue-700 font-medium shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <MessageSquare size={20} />
          Asistente General
        </button>

        <button
          onClick={() => setActiveTab('plan')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'plan' 
              ? 'bg-purple-50 text-purple-700 font-medium shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <FileText size={20} />
          Generador de Planes
        </button>

        <button
          onClick={() => setActiveTab('voice')}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'voice' 
              ? 'bg-indigo-50 text-indigo-700 font-medium shadow-sm' 
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Mic size={20} />
          Modo Voz (Live)
        </button>
        
        <div className="mt-auto p-4 bg-slate-50 rounded-xl text-xs text-slate-500">
          <p className="font-medium mb-1">Información de Ley</p>
          <p>Incluye referencias a Ley 2216 de 2022 y guías ICBF.</p>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-6 h-[100vh] overflow-hidden">
        {activeTab === 'chat' && <ChatInterface userName={username} />}
        {activeTab === 'plan' && <PlanGenerator />}
        {activeTab === 'voice' && <VoiceAgent />}
      </main>
    </div>
  );
};

export default App;
