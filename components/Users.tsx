
import React, { useState } from 'react';
import { User } from '../types';

interface UsersProps {
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}

const Users: React.FC<UsersProps> = ({ users, onAddUser, onUpdateUser, onDeleteUser }) => {
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<'admin' | 'vendor'>('vendor');
  
  // States para modal de reset de senha
  const [selectedUserToReset, setSelectedUserToReset] = useState<User | null>(null);
  const [resetPassword, setResetPassword] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername || !newPassword) return;
    onAddUser({
      id: Date.now().toString(),
      username: newUsername,
      password: newPassword,
      role: newRole
    });
    setNewUsername('');
    setNewPassword('');
    alert("Usuário criado com sucesso!");
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserToReset || !resetPassword) return;
    onUpdateUser({ ...selectedUserToReset, password: resetPassword });
    setSelectedUserToReset(null);
    setResetPassword('');
    alert(`Senha de ${selectedUserToReset.username} alterada com sucesso!`);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="bg-white rounded-2xl shadow-xl border border-purple-50 p-8">
          <h2 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Novo Usuário</h2>
          <form onSubmit={handleAdd} className="space-y-6">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Login de Acesso</label>
              <input 
                type="text" 
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none bg-white text-black font-black text-lg shadow-sm" 
                placeholder="Ex: joao_vendas"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Senha</label>
              <input 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none bg-white text-black font-black text-lg shadow-sm" 
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Cargo / Permissões</label>
              <select 
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as 'admin' | 'vendor')}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none bg-white text-black font-black text-lg shadow-sm appearance-none"
              >
                <option value="vendor">VENDEDOR (Acesso PDV)</option>
                <option value="admin">ADMIN (Acesso Total)</option>
              </select>
            </div>
            <button type="submit" className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-purple-700 transition-all shadow-xl text-lg uppercase tracking-wider active:scale-[0.98]">
              SALVAR NOVO USUÁRIO
            </button>
          </form>
        </section>

        <section className="bg-white rounded-2xl shadow-sm border border-purple-50 p-8">
          <h2 className="text-2xl font-black text-slate-900 mb-8">Equipe Cadastrada</h2>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="flex items-center justify-between p-5 border-2 border-purple-50 rounded-2xl bg-slate-50/50 hover:border-purple-200 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shadow-sm border-2 border-white ${user.role === 'admin' ? 'bg-indigo-600' : 'bg-purple-600'}`}>
                    <span className="text-white">{user.role === 'admin' ? '💼' : '👤'}</span>
                  </div>
                  <div>
                    <h4 className="font-black text-slate-900 text-lg leading-tight">{user.username}</h4>
                    <p className="text-[10px] text-purple-600 font-black uppercase tracking-[0.2em] mt-1">{user.role}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSelectedUserToReset(user)}
                    className="w-10 h-10 flex items-center justify-center bg-white text-purple-600 border border-purple-100 rounded-xl hover:bg-purple-600 hover:text-white transition-all shadow-sm"
                    title="Redefinir Senha"
                  >
                    🔑
                  </button>
                  {user.username !== 'admin' && (
                    <button 
                        onClick={() => { if(window.confirm(`Deseja remover o acesso de ${user.username}?`)) onDeleteUser(user.id) }}
                        className="w-10 h-10 flex items-center justify-center bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all font-black text-lg shadow-sm"
                        title="Remover Usuário"
                    >
                        ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Modal Admin Reset Password */}
      {selectedUserToReset && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-[2rem] w-full max-w-sm overflow-hidden shadow-2xl p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-black text-slate-900 mb-2">Redefinir Senha</h3>
            <p className="text-xs font-bold text-purple-600 uppercase tracking-widest mb-8">Usuário: {selectedUserToReset.username}</p>
            
            <form onSubmit={handleResetPassword} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Nova Senha Temporária</label>
                <input 
                  type="password"
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none font-black text-lg shadow-sm bg-slate-50"
                  placeholder="••••••••"
                  autoFocus
                  required
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => { setSelectedUserToReset(null); setResetPassword(''); }}
                  className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-xl text-xs uppercase hover:bg-slate-200 transition-all"
                >Cancelar</button>
                <button 
                  type="submit"
                  className="flex-1 py-4 bg-purple-700 text-white font-black rounded-xl text-xs uppercase hover:bg-purple-800 transition-all shadow-lg"
                >Confirmar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
