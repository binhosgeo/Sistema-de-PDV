
import React, { useState } from 'react';
import { Sale, User, CommissionPayment } from '../types';

interface CommissionsProps {
  sales: Sale[];
  users: User[];
  commissionPayments: CommissionPayment[];
  onAddPayment: (payment: CommissionPayment) => void;
}

const Commissions: React.FC<CommissionsProps> = ({ sales, users, commissionPayments, onAddPayment }) => {
  const [selectedVendor, setSelectedVendor] = useState<User | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>('');
  const [paymentType, setPaymentType] = useState<'Parcial' | 'Total'>('Total');

  const vendors = users.filter(u => u.role === 'vendor' || u.role === 'admin');

  const getStats = (vendorId: string, vendorUsername: string) => {
    const earned = sales
      .filter(s => s.vendorId === vendorId)
      .reduce((acc, sale) => {
        const saleComm = sale.items.reduce((itemAcc, item) => itemAcc + (item.commission * item.quantity), 0);
        return acc + saleComm;
      }, 0);

    const paid = commissionPayments
      .filter(p => p.vendorId === vendorId)
      .reduce((acc, p) => acc + p.amount, 0);

    return { earned, paid, balance: earned - paid };
  };

  const handleRegisterPayment = () => {
    if (!selectedVendor) return;
    const stats = getStats(selectedVendor.id, selectedVendor.username);
    
    const amountToPay = paymentType === 'Total' ? stats.balance : Number(paymentAmount);

    if (amountToPay <= 0) {
      alert("Valor inválido para pagamento.");
      return;
    }

    if (paymentType === 'Parcial' && amountToPay > stats.balance) {
      alert("O valor parcial não pode ser maior que o saldo devedor.");
      return;
    }

    const newPayment: CommissionPayment = {
      id: Math.random().toString(36).substr(2, 6).toUpperCase(),
      vendorId: selectedVendor.id,
      vendorName: selectedVendor.username,
      amount: amountToPay,
      date: new Date().toLocaleDateString(),
      timestamp: Date.now(),
      type: paymentType
    };

    onAddPayment(newPayment);
    setSelectedVendor(null);
    setPaymentAmount('');
    setPaymentType('Total');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-xl border border-purple-50 p-8">
        <div className="flex items-center gap-3 mb-8">
          <span className="text-3xl">💰</span>
          <div>
            <h2 className="text-2xl font-black text-slate-800">Gestão de Comissões</h2>
            <p className="text-slate-500 font-bold text-sm">Controle de pagamentos realizados aos vendedores.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map(vendor => {
            const stats = getStats(vendor.id, vendor.username);
            
            return (
              <div key={vendor.id} className="border-2 border-purple-50 p-6 rounded-3xl bg-[#FDFDFF] hover:border-purple-200 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="text-xl font-black text-slate-800">{vendor.username}</h4>
                      <p className="text-[10px] text-purple-600 font-black uppercase tracking-widest">{vendor.role}</p>
                    </div>
                    <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">👤</div>
                  </div>
                  
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-400">Total Gerado:</span>
                      <span className="text-slate-700">R$ {stats.earned.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-400">Total Pago:</span>
                      <span className="text-green-600">R$ {stats.paid.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t-2 border-dashed border-purple-50 pt-4">
                  <p className="text-[10px] text-slate-400 font-black uppercase mb-1">Saldo Devedor</p>
                  <p className={`text-2xl font-black ${stats.balance > 0 ? 'text-purple-700' : 'text-slate-300'}`}>
                    R$ {stats.balance.toFixed(2)}
                  </p>
                  
                  {stats.balance > 0 && (
                    <button 
                      onClick={() => {
                        setSelectedVendor(vendor);
                        setPaymentType('Total');
                        setPaymentAmount(stats.balance.toFixed(2));
                      }}
                      className="w-full mt-4 bg-purple-700 text-white font-black py-3 rounded-xl text-xs uppercase hover:bg-purple-800 transition-all shadow-md active:scale-95"
                    >
                      Realizar Pagamento
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Histórico de Pagamentos */}
      <div className="bg-white rounded-2xl shadow-sm border border-purple-50 p-8">
        <h3 className="text-lg font-black text-slate-800 mb-6 flex items-center gap-2">
          <span className="text-green-500">📄</span> Últimos Pagamentos Realizados
        </h3>
        <div className="space-y-3">
          {commissionPayments.length === 0 ? (
            <p className="text-center py-10 text-slate-400 font-bold italic">Nenhum pagamento registrado ainda.</p>
          ) : (
            commissionPayments.slice(0, 10).map(payment => (
              <div key={payment.id} className="flex justify-between items-center p-4 border-2 border-slate-50 rounded-2xl">
                <div>
                  <p className="text-sm font-black text-slate-900">{payment.vendorName}</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">{payment.date} • Pagamento {payment.type}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-green-600">R$ {payment.amount.toFixed(2)}</p>
                  <p className="text-[8px] font-black text-slate-300">ID: {payment.id}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal de Pagamento */}
      {selectedVendor && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-8">
            <h3 className="text-2xl font-black text-slate-900 mb-2">Pagar Comissão</h3>
            <p className="text-sm font-bold text-slate-500 mb-8 uppercase tracking-widest">Vendedor: {selectedVendor.username}</p>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Tipo de Pagamento</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => {
                      setPaymentType('Total');
                      const stats = getStats(selectedVendor.id, selectedVendor.username);
                      setPaymentAmount(stats.balance.toFixed(2));
                    }}
                    className={`py-3 rounded-xl font-black text-xs uppercase border-2 transition-all ${paymentType === 'Total' ? 'bg-purple-700 text-white border-purple-700' : 'border-purple-50 text-slate-500'}`}
                  >Zerar Saldo (Total)</button>
                  <button 
                    onClick={() => setPaymentType('Parcial')}
                    className={`py-3 rounded-xl font-black text-xs uppercase border-2 transition-all ${paymentType === 'Parcial' ? 'bg-purple-700 text-white border-purple-700' : 'border-purple-50 text-slate-500'}`}
                  >Parcial</button>
                </div>
              </div>

              {paymentType === 'Parcial' && (
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Valor do Pagamento (R$)</label>
                  <input 
                    type="number" 
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none font-black text-lg shadow-sm"
                    placeholder="0,00"
                    step="0.01"
                  />
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setSelectedVendor(null)}
                  className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-xl text-xs uppercase hover:bg-slate-200 transition-all"
                >Cancelar</button>
                <button 
                  onClick={handleRegisterPayment}
                  className="flex-1 py-4 bg-green-600 text-white font-black rounded-xl text-xs uppercase hover:bg-green-700 transition-all shadow-lg"
                >Confirmar Pagamento</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Commissions;
