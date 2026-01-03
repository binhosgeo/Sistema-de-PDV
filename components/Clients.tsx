
import React, { useState, useMemo } from 'react';
import { Client, User, ClientStatus, Interaction } from '../types';

interface ClientsProps {
  clients: Client[];
  onAddClient: (c: Client) => void;
  onUpdateClient: (c: Client) => void;
  currentUser: User;
}

const Clients: React.FC<ClientsProps> = ({ clients, onAddClient, onUpdateClient, currentUser }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [newInteraction, setNewInteraction] = useState({ type: 'Nota' as any, description: '' });
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    tradeName: '',
    phone: '',
    email: '',
    cpf: '',
    cnpj: '',
    city: '',
    neighborhood: '',
    address: '',
    status: 'Lead' as ClientStatus,
    nextContactDate: ''
  });

  const filteredClients = useMemo(() => {
    let list = currentUser.role === 'admin' 
      ? clients 
      : clients.filter(c => c.createdBy === currentUser.id);

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      list = list.filter(c => 
        c.fullName.toLowerCase().includes(term) || 
        c.tradeName.toLowerCase().includes(term) ||
        c.city.toLowerCase().includes(term)
      );
    }
    return list;
  }, [clients, currentUser, searchTerm]);

  const stats = useMemo(() => {
    return {
      leads: filteredClients.filter(c => c.status === 'Lead').length,
      negotiation: filteredClients.filter(c => c.status === 'Negociação').length,
      active: filteredClients.filter(c => c.status === 'Ativo').length,
      recovery: filteredClients.filter(c => c.status === 'Recuperação').length,
    };
  }, [filteredClients]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddClient({ 
      ...formData, 
      id: Date.now().toString(),
      createdBy: currentUser.id,
      interactions: [],
      status: formData.status || 'Lead'
    });
    setFormData({ fullName: '', tradeName: '', phone: '', email: '', cpf: '', cnpj: '', city: '', neighborhood: '', address: '', status: 'Lead', nextContactDate: '' });
    setShowAddForm(false);
  };

  const handleAddInteraction = () => {
    if (!selectedClient || !newInteraction.description) return;
    
    const interaction: Interaction = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString().slice(0, 5),
      type: newInteraction.type,
      description: newInteraction.description
    };

    const updatedClient = {
      ...selectedClient,
      interactions: [interaction, ...selectedClient.interactions]
    };

    onUpdateClient(updatedClient);
    setSelectedClient(updatedClient);
    setNewInteraction({ type: 'Nota', description: '' });
  };

  const handleStatusChange = (status: ClientStatus) => {
    if (!selectedClient) return;
    const updatedClient = { ...selectedClient, status };
    onUpdateClient(updatedClient);
    setSelectedClient(updatedClient);
  };

  const getStatusColor = (status: ClientStatus) => {
    switch (status) {
      case 'Lead': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Negociação': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Ativo': return 'bg-green-100 text-green-700 border-green-200';
      case 'Recuperação': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Inativo': return 'bg-slate-100 text-slate-500 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Dashboard CRM */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border-b-4 border-blue-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Leads (Novos)</p>
          <p className="text-2xl font-black text-slate-800">{stats.leads}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border-b-4 border-orange-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Em Negociação</p>
          <p className="text-2xl font-black text-slate-800">{stats.negotiation}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border-b-4 border-green-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clientes Ativos</p>
          <p className="text-2xl font-black text-slate-800">{stats.active}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border-b-4 border-purple-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recuperação</p>
          <p className="text-2xl font-black text-slate-800">{stats.recovery}</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="relative w-full md:w-96">
           <input 
            type="text" 
            placeholder="Buscar por nome, comércio ou cidade..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-purple-50 focus:border-purple-600 font-bold outline-none shadow-sm transition-all"
           />
           <span className="absolute left-3.5 top-3.5 text-slate-300 font-bold text-lg">🔍</span>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="w-full md:w-auto bg-purple-700 text-white font-black px-8 py-3.5 rounded-xl hover:bg-purple-800 shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          {showAddForm ? 'FECHAR FORMULÁRIO' : '+ CADASTRAR NOVO CONTATO'}
        </button>
      </div>

      {showAddForm && (
        <section className="bg-white rounded-3xl shadow-2xl border-2 border-purple-100 p-8 animate-in fade-in slide-in-from-top-4 duration-300">
          <h2 className="text-2xl font-black text-slate-900 mb-8 tracking-tight flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-700 text-sm">👤</span>
            Ficha de Cadastro CRM
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Nome Completo / Razão Social *</label>
                <input type="text" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} required className="w-full px-5 py-4 rounded-xl border-2 border-purple-50 font-black text-lg" />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Estágio de Venda</label>
                <select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value as ClientStatus})} className="w-full px-5 py-4 rounded-xl border-2 border-purple-50 font-black text-lg">
                  <option value="Lead">Lead (Aguardando contato)</option>
                  <option value="Negociação">Em Negociação</option>
                  <option value="Ativo">Cliente Ativo</option>
                  <option value="Recuperação">Recuperação (Ex-cliente)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Nome Fantasia (Comércio)</label>
                <input type="text" value={formData.tradeName} onChange={(e) => setFormData({...formData, tradeName: e.target.value})} className="w-full px-5 py-4 rounded-xl border-2 border-purple-50 font-black text-lg" />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Telefone Principal *</label>
                <input type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} required className="w-full px-5 py-4 rounded-xl border-2 border-purple-50 font-black text-lg" />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Cidade</label>
                <input type="text" value={formData.city} onChange={(e) => setFormData({...formData, city: e.target.value})} className="w-full px-5 py-4 rounded-xl border-2 border-purple-50 font-black text-lg" />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Agendar Retorno</label>
                <input type="date" value={formData.nextContactDate} onChange={(e) => setFormData({...formData, nextContactDate: e.target.value})} className="w-full px-5 py-4 rounded-xl border-2 border-purple-50 font-black text-lg" />
              </div>
            </div>
            <button type="submit" className="w-full bg-purple-700 text-white font-black py-5 rounded-2xl hover:bg-purple-800 shadow-xl text-lg uppercase tracking-wider">
              SALVAR NO CRM
            </button>
          </form>
        </section>
      )}

      {/* Lista de Clientes / Cards CRM */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredClients.length === 0 ? (
          <div className="col-span-full py-20 text-center text-slate-300 font-black uppercase tracking-widest italic opacity-50 bg-white rounded-3xl border-2 border-dashed border-purple-100">
            Nenhum contato encontrado no CRM
          </div>
        ) : (
          filteredClients.map(c => (
            <div key={c.id} className="bg-white rounded-2xl border-2 border-purple-50 hover:border-purple-300 hover:shadow-xl transition-all p-6 group cursor-pointer" onClick={() => setSelectedClient(c)}>
              <div className="flex justify-between items-start mb-4">
                 <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border-2 ${getStatusColor(c.status)}`}>
                    {c.status}
                 </div>
                 {c.nextContactDate && (
                   <span className="text-[10px] font-black text-red-500 flex items-center gap-1">
                     📅 Retorno: {new Date(c.nextContactDate).toLocaleDateString()}
                   </span>
                 )}
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                 <div className="w-14 h-14 bg-slate-50 rounded-2xl shadow-inner border border-purple-50 flex items-center justify-center text-2xl group-hover:bg-purple-700 group-hover:text-white transition-all">
                    {c.status === 'Ativo' ? '🤝' : '👤'}
                 </div>
                 <div className="flex-1 overflow-hidden">
                    <h4 className="font-black text-slate-900 text-base leading-tight truncate">{c.fullName}</h4>
                    <p className="text-[11px] text-purple-600 font-bold uppercase truncate">{c.tradeName || 'Pessoa Física'}</p>
                 </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-purple-50">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-300 text-xs">📱</span>
                  <span className="font-bold text-slate-700">{c.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-300 text-xs">📍</span>
                  <span className="font-bold text-slate-600">{c.city}</span>
                </div>
                <div className="pt-2">
                   <p className="text-[10px] font-black text-slate-300 uppercase mb-1">Última Interação</p>
                   <p className="text-[11px] text-slate-500 font-medium italic line-clamp-1">
                     {c.interactions?.[0]?.description || 'Nenhum histórico registrado.'}
                   </p>
                </div>
              </div>
            </div>
          ))
        )}
      </section>

      {/* Modal de Gestão CRM (Detalhes e Histórico) */}
      {selectedClient && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[100] p-4 overflow-y-auto">
          <div className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            {/* Header Modal */}
            <div className={`p-8 text-white flex justify-between items-center ${getStatusColor(selectedClient.status).replace('bg-', 'bg-').split(' ')[0] === 'bg-blue-100' ? 'bg-blue-600' : 
                          getStatusColor(selectedClient.status).split(' ')[0] === 'bg-orange-100' ? 'bg-orange-600' :
                          getStatusColor(selectedClient.status).split(' ')[0] === 'bg-green-100' ? 'bg-green-600' :
                          getStatusColor(selectedClient.status).split(' ')[0] === 'bg-purple-100' ? 'bg-purple-600' : 'bg-slate-700'}`}>
              <div>
                <h3 className="text-2xl font-black">{selectedClient.fullName}</h3>
                <p className="font-bold opacity-80 uppercase text-xs tracking-widest">{selectedClient.tradeName || 'GESTÃO DE RELACIONAMENTO'}</p>
              </div>
              <button 
                onClick={() => setSelectedClient(null)}
                className="w-12 h-12 flex items-center justify-center bg-white/20 hover:bg-white/40 rounded-full transition-all text-xl font-bold"
              >✕</button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Estágio Funil no Modal */}
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Alterar Estágio no Funil</p>
                <div className="flex flex-wrap gap-2">
                  {(['Lead', 'Negociação', 'Ativo', 'Recuperação', 'Inativo'] as ClientStatus[]).map(s => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(s)}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${selectedClient.status === s ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'border-slate-100 text-slate-400 hover:border-purple-200'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Informações Básicas */}
              <div className="grid grid-cols-2 gap-6 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                 <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Contato</p>
                    <p className="font-black text-slate-800">{selectedClient.phone}</p>
                    <p className="text-xs text-slate-500">{selectedClient.email || 'E-mail não informado'}</p>
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Localização</p>
                    <p className="font-black text-slate-800">{selectedClient.city}</p>
                    <p className="text-xs text-slate-500">{selectedClient.neighborhood || 'Bairro não informado'}</p>
                 </div>
              </div>

              {/* Nova Interação */}
              <div className="space-y-3">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registrar Nova Interação</p>
                 <div className="flex gap-2 mb-2">
                    {['WhatsApp', 'Telefone', 'Visita', 'Nota'].map(t => (
                      <button 
                        key={t}
                        onClick={() => setNewInteraction({...newInteraction, type: t as any})}
                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${newInteraction.type === t ? 'bg-purple-700 text-white' : 'bg-white border border-slate-200 text-slate-500'}`}
                      >{t}</button>
                    ))}
                 </div>
                 <textarea 
                  value={newInteraction.description}
                  onChange={(e) => setNewInteraction({...newInteraction, description: e.target.value})}
                  className="w-full px-5 py-4 rounded-2xl border-2 border-purple-50 focus:border-purple-600 outline-none font-bold text-slate-700 min-h-[100px]"
                  placeholder="Descreva o que foi conversado..."
                 />
                 <button 
                  onClick={handleAddInteraction}
                  className="w-full bg-slate-900 text-white font-black py-4 rounded-xl hover:bg-purple-700 transition-all shadow-lg active:scale-95"
                 >ADICIONAR AO HISTÓRICO</button>
              </div>

              {/* Linha do Tempo */}
              <div className="space-y-4">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Linha do Tempo de Relacionamento</p>
                 <div className="space-y-4">
                    {selectedClient.interactions.length === 0 ? (
                      <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 font-bold italic text-sm">
                        Nenhuma interação registrada ainda.
                      </div>
                    ) : (
                      selectedClient.interactions.map(inter => (
                        <div key={inter.id} className="relative pl-6 border-l-2 border-purple-100 py-2">
                           <div className="absolute -left-1.5 top-3 w-3 h-3 bg-purple-600 rounded-full border-2 border-white"></div>
                           <div className="flex justify-between items-start mb-1">
                              <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${inter.type === 'WhatsApp' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                                {inter.type}
                              </span>
                              <span className="text-[9px] font-bold text-slate-400">{inter.date}</span>
                           </div>
                           <p className="text-sm font-bold text-slate-700 bg-slate-50 p-3 rounded-xl">
                              {inter.description}
                           </p>
                        </div>
                      ))
                    )}
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
