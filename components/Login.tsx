
import React, { useState } from 'react';
import { User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, users }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const foundUser = users.find(u => u.username === username && u.password === password);
    
    if (foundUser) {
      onLogin(foundUser);
    } else {
      setError('Usuário ou senha incorretos.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F3F0FF] p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-md text-center border border-purple-50">
        <div className="mb-8 flex justify-center">
          <div className="w-20 h-20 bg-purple-700 rounded-2xl flex items-center justify-center shadow-lg transform -rotate-6">
            <svg className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
               <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
            </svg>
          </div>
        </div>
        
        <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Rotas Uvas</h1>
        <p className="text-purple-600 font-bold uppercase text-xs tracking-[0.2em] mb-10">Acesso Restrito ao Sistema</p>
        
        {error && <p className="mb-4 text-red-500 font-bold text-sm bg-red-50 p-3 rounded-lg">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-6 text-left">
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Usuário</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => {setUsername(e.target.value); setError('');}}
              className="w-full px-5 py-4 rounded-xl border-2 border-purple-50 focus:border-purple-600 focus:outline-none transition-all text-black font-bold text-lg bg-white"
              placeholder="Digite seu login"
              required
            />
          </div>
          
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => {setPassword(e.target.value); setError('');}}
              className="w-full px-5 py-4 rounded-xl border-2 border-purple-50 focus:border-purple-600 focus:outline-none transition-all text-black font-bold text-lg bg-white"
              placeholder="••••••••"
              required
            />
          </div>
          
          <button 
            type="submit"
            className="w-full bg-purple-700 text-white font-black py-4 rounded-xl hover:bg-purple-800 transition-all shadow-xl hover:shadow-purple-200 active:scale-95 text-lg"
          >
            ENTRAR NO SISTEMA
          </button>
        </form>
        
        <p className="mt-10 text-xs font-bold text-slate-400">Copyright © 2024 Rotas Uvas</p>
      </div>
    </div>
  );
};

export default Login;
