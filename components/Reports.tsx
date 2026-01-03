
import React from 'react';
import { Sale } from '../types';

interface ReportsProps {
  sales: Sale[];
}

const Reports: React.FC<ReportsProps> = ({ sales }) => {
  const totalRevenue = sales.reduce((acc, s) => acc + s.total, 0);
  const paidRevenue = sales.filter(s => s.status === 'Pago').reduce((acc, s) => acc + s.total, 0);
  const pendingRevenue = sales.filter(s => s.status === 'Pendente').reduce((acc, s) => acc + s.total, 0);
  
  const totalSalesCount = sales.length;
  const ticketMedio = totalSalesCount > 0 ? totalRevenue / totalSalesCount : 0;

  // Simple logic for Top Products
  const productStats: Record<string, number> = {};
  sales.forEach(s => s.items.forEach(item => {
    productStats[item.productName] = (productStats[item.productName] || 0) + item.quantity;
  }));
  const topProducts = Object.entries(productStats).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-purple-50">
          <p className="text-xs font-bold text-slate-400 uppercase mb-1">Faturamento Total</p>
          <p className="text-2xl font-black text-purple-700">R$ {totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-50">
          <p className="text-xs font-bold text-slate-400 uppercase mb-1">Recebido</p>
          <p className="text-2xl font-black text-green-600">R$ {paidRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-orange-50">
          <p className="text-xs font-bold text-slate-400 uppercase mb-1">A Receber</p>
          <p className="text-2xl font-black text-orange-500">R$ {pendingRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-50">
          <p className="text-xs font-bold text-slate-400 uppercase mb-1">Ticket Médio</p>
          <p className="text-2xl font-black text-blue-600">R$ {ticketMedio.toFixed(2)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Produtos Mais Vendidos</h3>
          <div className="space-y-4">
            {topProducts.map(([name, qty], idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 flex items-center justify-center bg-slate-100 rounded text-xs font-bold text-slate-500">{idx + 1}</span>
                  <span className="text-sm font-medium text-slate-700">{name}</span>
                </div>
                <span className="text-sm font-bold text-purple-600">{qty} unidades</span>
              </div>
            ))}
            {topProducts.length === 0 && <p className="text-slate-400 text-sm italic">Nenhuma venda registrada.</p>}
          </div>
        </section>

        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Resumo Operacional</h3>
          <div className="space-y-4">
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm text-slate-500">Total de Pedidos</span>
              <span className="text-sm font-bold text-slate-800">{totalSalesCount}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm text-slate-500">Pedidos a Prazo</span>
              <span className="text-sm font-bold text-slate-800">{sales.filter(s => s.paymentMethod === 'Prazo').length}</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm text-slate-500">Vendedores Ativos</span>
              <span className="text-sm font-bold text-slate-800">{new Set(sales.map(s => s.vendor)).size}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Reports;
