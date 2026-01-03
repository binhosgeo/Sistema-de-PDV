
import React, { useState } from 'react';
import { Tab, User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  currentUser: User;
  onLogout: () => void;
  onUpdateUser: (user: User) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, currentUser, onLogout, onUpdateUser }) => {
  const isAdmin = currentUser.role === 'admin';
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  
  const allTabs = [
    { id: Tab.VENDAS, label: 'Vendas', vendorAccess: true },
    { id: Tab.PENDENCIAS, label: 'Pendências', vendorAccess: true },
    { id: Tab.PRODUTOS, label: 'Produtos', vendorAccess: false },
    { id: Tab.CLIENTES, label: 'Clientes', vendorAccess: true },
    { id: Tab.USUARIOS, label: 'Usuários', vendorAccess: false },
    { id: Tab.RELATORIOS, label: 'Relatórios', vendorAccess: false },
    { id: Tab.COMISSOES, label: 'Comissões', vendorAccess: false },
    { id: Tab.ESPELHO, label: 'Espelho de Pedidos', icon: '📋', vendorAccess: true },
  ];

  const visibleTabs = allTabs.filter(t => isAdmin || t.vendorAccess);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword) return;
    onUpdateUser({ ...currentUser, password: newPassword });
    setShowPasswordModal(false);
    setNewPassword('');
    alert("Senha alterada com sucesso!");
  };

  return (
    <div className="min-h-screen bg-[#F3F0FF]">
      {/* Header */}
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-3">
          <svg className="w-8 h-8 text-slate-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
          </svg>
          <span className="text-xl font-extrabold text-slate-900 tracking-tight">Rotas Uvas</span>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-black text-slate-700 leading-tight">{currentUser.username}</p>
            <p className="text-[10px] font-bold text-purple-500 uppercase">{currentUser.role === 'admin' ? 'Administrador' : 'Vendedor'}</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowPasswordModal(true)}
              className="bg-slate-50 text-slate-600 px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-100 transition-all border border-slate-200"
              title="Mudar minha senha"
            >
              🔒 Senha
            </button>
            <button 
              onClick={onLogout}
              className="bg-purple-600 text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-purple-700 transition-all shadow-md active:scale-95"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Modal de Alteração de Senha (Self) */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl p-8">
            <h3 className="text-xl font-black text-slate-900 mb-6">Alterar Minha Senha</h3>
            <form onSubmit={handlePasswordChange} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Nova Senha</label>
                <input 
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none font-bold"
                  placeholder="Mínimo 4 caracteres"
                  autoFocus
                  required
                />
              </div>
              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 py-4 bg-slate-50 text-slate-400 font-bold rounded-xl text-xs uppercase"
                >Cancelar</button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-purple-700 text-white font-black rounded-xl text-xs uppercase hover:bg-purple-800 transition-all shadow-lg"
                >Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className="max-w-7xl mx-auto px-6 mt-6">
        <div className="flex flex-wrap gap-3 overflow-x-auto pb-4 scrollbar-hide">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-8 py-3 rounded-xl text-sm font-extrabold transition-all whitespace-nowrap shadow-sm border-2 ${
                activeTab === tab.id
                  ? 'bg-purple-700 text-white border-purple-700'
                  : 'bg-white text-slate-500 border-white hover:border-purple-200 hover:text-purple-600'
              }`}
            >
              {tab.icon && (
                <span className={`mr-2 ${activeTab === tab.id ? 'text-white' : 'text-purple-500'}`}>
                  {tab.icon}
                </span>
              )}
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-6 pb-20">
        {children}
      </main>
    </div>
  );
};

export default Layout;
