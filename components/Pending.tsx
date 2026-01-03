
import React from 'react';
import { Sale, User } from '../types';

interface PendingProps {
  sales: Sale[];
  onUpdateSale: (sale: Sale) => void;
  currentUser: User;
}

const Pending: React.FC<PendingProps> = ({ sales, onUpdateSale, currentUser }) => {
  const isAdmin = currentUser.role === 'admin';
  const pendingSales = sales.filter(s => 
    s.status === 'Pendente' && (isAdmin || s.vendorId === currentUser.id)
  );

  const handlePay = (sale: Sale) => {
    if (!isAdmin) {
      alert("Apenas o administrador pode confirmar o recebimento de títulos a prazo.");
      return;
    }
    onUpdateSale({ ...sale, status: 'Pago' });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center gap-3 mb-8">
            <span className="text-3xl">⏳</span>
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Pendências Financeiras</h2>
                <p className="text-slate-500">Pedidos realizados a prazo que aguardam pagamento.</p>
                {!isAdmin && (
                  <p className="text-[10px] text-orange-600 font-black mt-1 uppercase tracking-wider">Apenas o Admin pode baixar títulos.</p>
                )}
            </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b text-slate-400 text-sm uppercase">
                <th className="py-3 px-2">Vencimento</th>
                <th className="py-3 px-2">Cliente</th>
                <th className="py-3 px-2">Vendedor</th>
                <th className="py-3 px-2 text-right">Valor Total</th>
                <th className="py-3 px-2 text-center">Ações</th>
              </tr>
            </thead>
            <tbody>
              {pendingSales.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 italic font-bold">Nenhuma pendência encontrada.</td>
                </tr>
              ) : (
                pendingSales.map(sale => (
                  <tr key={sale.id} className="border-b hover:bg-slate-50">
                    <td className="py-4 px-2 text-sm text-orange-600 font-black">
                      {sale.billingDate ? new Date(sale.billingDate).toLocaleDateString() : sale.date}
                    </td>
                    <td className="py-4 px-2 font-black text-slate-800">
                      <div>
                        {sale.clientName}
                        {sale.clientTradeName && <p className="text-[9px] text-slate-400 font-bold uppercase">{sale.clientTradeName}</p>}
                      </div>
                    </td>
                    <td className="py-4 px-2 text-sm text-slate-500 font-bold">{sale.vendor}</td>
                    <td className="py-4 px-2 text-right font-black text-orange-600">R$ {sale.total.toFixed(2)}</td>
                    <td className="py-4 px-2 text-center">
                      {isAdmin ? (
                        <button 
                          onClick={() => handlePay(sale)}
                          className="bg-green-600 text-white px-4 py-1.5 rounded-lg text-xs font-black hover:bg-green-700 shadow-sm transition-all active:scale-95"
                        >
                          RECEBER
                        </button>
                      ) : (
                        <span className="bg-slate-100 text-slate-400 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase">
                          Aguardando Admin
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Pending;
