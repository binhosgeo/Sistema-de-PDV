
import React, { useState, useMemo } from 'react';
import { Sale, User, SaleItem } from '../types';
import { getSalesInsight } from '../services/geminiService';

interface OrderMirrorProps {
  sales: Sale[];
  currentUser: User;
}

const OrderMirror: React.FC<OrderMirrorProps> = ({ sales, currentUser }) => {
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);

  const filteredSales = useMemo(() => {
    let list = currentUser.role === 'admin' 
      ? sales 
      : sales.filter(s => s.vendorId === currentUser.id);

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      list = list.filter(s => 
        s.id.toLowerCase().includes(term) || 
        s.clientName.toLowerCase().includes(term) ||
        (s.clientTradeName && s.clientTradeName.toLowerCase().includes(term))
      );
    }

    if (dateFilter) {
      const formattedFilterDate = new Date(dateFilter + 'T00:00:00').toLocaleDateString();
      list = list.filter(s => s.date === formattedFilterDate);
    }

    return list;
  }, [sales, currentUser, searchTerm, dateFilter]);

  const totalAmount = filteredSales.reduce((acc, s) => acc + s.total, 0);

  const printThermalReceipt = (sale: Sale) => {
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) {
      alert('Por favor, permita pop-ups para imprimir o recibo.');
      return;
    }

    const itemsHtml = sale.items.map((item: SaleItem) => `
      <tr>
        <td style="padding: 2px 0;">${item.quantity}x ${item.productName.substring(0, 22)}</td>
        <td style="text-align: right; padding: 2px 0;">${(item.quantity * item.price).toFixed(2)}</td>
      </tr>
    `).join('');

    const promissoryNoteHtml = sale.paymentMethod === 'Prazo' ? `
      <div class="divider"></div>
      <div class="center bold" style="font-size: 14px; margin-top: 10px;">NOTA PROMISSÓRIA</div>
      <div style="font-size: 10px; line-height: 1.4; margin-top: 8px; text-align: justify;">
        Eu, <b>${sale.clientName.toUpperCase()}</b>, CPF/CNPJ: <b>${sale.clientDoc || '---'}</b>, 
        reconheço a dívida no valor de <b>R$ ${sale.total.toFixed(2)}</b> referente ao pedido 
        <b>#${sale.id}</b>, e comprometo-me a efetuar o pagamento impreterivelmente até o dia 
        <b>${sale.billingDate ? new Date(sale.billingDate).toLocaleDateString() : '---'}</b>.
      </div>
      <div style="margin-top: 40px; border-top: 1px solid #000; width: 100%;"></div>
      <div class="center" style="font-size: 9px; margin-top: 5px;">ASSINATURA DO DEVEDOR</div>
    ` : `
      <div style="margin-top: 40px; border-top: 1px solid #000; width: 80%; margin-left: 10%;"></div>
      <div class="center" style="font-size: 9px; margin-top: 5px;">ASSINATURA DO CLIENTE</div>
    `;

    const htmlContent = `
      <html>
        <head>
          <title>Recibo - ${sale.id}</title>
          <style>
            @page { margin: 0; size: 80mm auto; }
            body { 
              font-family: 'Courier New', Courier, monospace; 
              width: 80mm; 
              margin: 0; 
              padding: 5mm; 
              font-size: 12px; 
              color: #000;
            }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .divider { border-top: 1px dashed #000; margin: 5px 0; }
            .double-divider { border-top: 2px dashed #000; margin: 5px 0; }
            .header { font-size: 16px; margin-bottom: 2px; }
            .table { width: 100%; border-collapse: collapse; margin: 10px 0; }
            .total-row { font-size: 14px; margin-top: 10px; }
            .footer { font-size: 10px; margin-top: 20px; text-align: center; }
            @media print {
              body { width: 80mm; }
            }
          </style>
        </head>
        <body>
          <div class="center bold header">ROTAS UVAS</div>
          <div class="center">CUPOM DE PEDIDO</div>
          <div class="center">ID: #${sale.id}</div>
          
          <div class="divider"></div>
          
          <div><b>DATA:</b> ${sale.date}</div>
          <div><b>PGTO:</b> ${sale.paymentMethod.toUpperCase()}</div>
          ${sale.billingDate ? `<div><b>VENC:</b> ${new Date(sale.billingDate).toLocaleDateString()}</div>` : ''}
          <div><b>VENDEDOR:</b> ${sale.vendor.toUpperCase()}</div>
          
          <div class="divider"></div>
          
          <div class="bold">CLIENTE:</div>
          <div>${sale.clientName.toUpperCase()}</div>
          
          <div class="divider"></div>
          
          <table class="table">
            <thead>
              <tr>
                <th style="text-align: left;">ITEM</th>
                <th style="text-align: right;">VALOR</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
          
          <div class="double-divider"></div>
          
          <div class="total-row">
            <div style="display: flex; justify-content: space-between;">
              <span class="bold">TOTAL GERAL:</span>
              <span class="bold">R$ ${sale.total.toFixed(2)}</span>
            </div>
          </div>

          ${promissoryNoteHtml}

          <div class="footer">
            <p>OBRIGADO PELA PREFERÊNCIA!</p>
            <p>SISTEMA ROTAS UVAS PDV</p>
          </div>
          
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const printSummaryReport = () => {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) return;

    const salesHtml = filteredSales.map(s => `
      <tr>
        <td style="padding: 5px; border-bottom: 1px solid #eee;">${s.date}</td>
        <td style="padding: 5px; border-bottom: 1px solid #eee;">#${s.id}</td>
        <td style="padding: 5px; border-bottom: 1px solid #eee;">${s.clientName}</td>
        <td style="padding: 5px; border-bottom: 1px solid #eee; text-align: right;">R$ ${s.total.toFixed(2)}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <html>
        <head>
          <title>Relatório de Vendas</title>
          <style>
            body { font-family: sans-serif; padding: 20px; }
            .header { text-align: center; border-bottom: 2px solid #7c3aed; padding-bottom: 10px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th { background: #f3f4f6; padding: 10px; text-align: left; }
            .total { font-size: 20px; font-weight: bold; text-align: right; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>ROTAS UVAS</h1>
            <h2>Relatório Operacional</h2>
          </div>
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>ID</th>
                <th>Cliente</th>
                <th style="text-align: right;">Valor</th>
              </tr>
            </thead>
            <tbody>
              ${salesHtml}
            </tbody>
          </table>
          <div class="total">FATURAMENTO TOTAL: R$ ${totalAmount.toFixed(2)}</div>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      {selectedSale && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4 no-print">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="bg-purple-700 p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black">Pedido #{selectedSale.id}</h3>
                <p className="text-sm opacity-80 font-bold">{selectedSale.date}</p>
              </div>
              <button 
                onClick={() => setSelectedSale(null)}
                className="w-10 h-10 flex items-center justify-center bg-white/20 hover:bg-white/30 rounded-full transition-all text-xl font-bold"
              >✕</button>
            </div>
            
            <div className="p-8 overflow-y-auto space-y-6">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Cliente</p>
                  <p className="text-lg font-black text-slate-900">{selectedSale.clientName}</p>
                  {selectedSale.clientTradeName && (
                    <p className="text-xs font-bold text-purple-600 uppercase">Fantasia: {selectedSale.clientTradeName}</p>
                  )}
                  {selectedSale.clientDoc && (
                    <p className="text-[10px] font-bold text-slate-400">DOC: {selectedSale.clientDoc}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                  <span className={`text-xs px-2 py-1 rounded-full font-black ${selectedSale.status === 'Pago' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {selectedSale.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pagamento</p>
                    <p className="text-sm font-black text-slate-800">{selectedSale.paymentMethod}</p>
                  </div>
                  {selectedSale.billingDate && (
                    <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                      <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Data Cobrança</p>
                      <p className="text-sm font-black text-orange-700">{new Date(selectedSale.billingDate).toLocaleDateString()}</p>
                    </div>
                  )}
              </div>

              {(selectedSale.deliveryDate || selectedSale.deliveryLocation) && (
                <div className="bg-purple-50 p-4 rounded-xl space-y-2 border border-purple-100">
                   <p className="text-[10px] font-black text-purple-400 uppercase tracking-widest">Informações de Entrega</p>
                   {selectedSale.deliveryDate && (
                     <p className="text-sm font-black text-slate-800">📅 Data: {new Date(selectedSale.deliveryDate).toLocaleDateString()}</p>
                   )}
                   {selectedSale.deliveryLocation && (
                     <p className="text-sm font-black text-slate-800">📍 Local: {selectedSale.deliveryLocation}</p>
                   )}
                </div>
              )}

              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Itens</p>
                {selectedSale.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl">
                    <div>
                      <p className="font-black text-slate-800 text-sm">{item.productName}</p>
                      <p className="text-[10px] font-bold text-slate-500">{item.quantity} un x R$ {item.price.toFixed(2)}</p>
                    </div>
                    <p className="font-black text-purple-700">R$ {(item.quantity * item.price).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 rounded-2xl p-6 text-white flex justify-between items-center">
                <div className="text-right w-full">
                  <p className="text-[10px] font-black opacity-60 uppercase tracking-widest">Total Geral</p>
                  <p className="text-3xl font-black">R$ {selectedSale.total.toFixed(2)}</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
               <button 
                onClick={() => printThermalReceipt(selectedSale)}
                className="flex-1 bg-purple-700 text-white font-black py-4 rounded-xl hover:bg-purple-800 transition-all shadow-md active:scale-95 flex items-center justify-center gap-2"
               >
                 <span>🖨️</span> GERAR CUPOM {selectedSale.paymentMethod === 'Prazo' ? '+ PROMISSÓRIA' : ''}
               </button>
            </div>
          </div>
        </div>
      )}

      <section className="bg-white rounded-2xl shadow-xl border border-purple-100 p-8 no-print">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-700 text-2xl">📋</div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Espelho de Pedidos</h2>
              <p className="text-slate-500 font-bold text-sm">Gerencie e imprima comprovantes dos pedidos.</p>
            </div>
          </div>
          <button 
            onClick={printSummaryReport}
            className="bg-slate-900 text-white px-8 py-3 rounded-xl font-black flex items-center gap-2 hover:bg-purple-700 transition-all shadow-lg active:scale-95"
          >
            <span>🖨️</span> IMPRIMIR RELATÓRIO PDF
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="relative">
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Buscar Pedido ou Fantasia</label>
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ex: #AB12, Nome ou Fantasia"
              className="w-full pl-10 pr-5 py-3 rounded-xl border-2 border-purple-50 focus:border-purple-600 outline-none font-bold"
            />
            <span className="absolute left-4 bottom-3.5 text-slate-300 font-bold">🔍</span>
          </div>
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Data</label>
            <input 
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-5 py-3 rounded-xl border-2 border-purple-50 focus:border-purple-600 outline-none font-bold"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredSales.map(sale => (
            <div key={sale.id} className="bg-[#FAF9FF] p-5 rounded-2xl border-2 border-purple-50 hover:border-purple-200 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm font-black text-purple-700">#</div>
                <div>
                  <h4 className="font-black text-slate-900">ID {sale.id}</h4>
                  <p className="text-xs text-slate-500 font-bold uppercase">{sale.clientName} {sale.clientTradeName ? `(${sale.clientTradeName})` : ''} • R$ {sale.total.toFixed(2)}</p>
                  <div className="flex gap-3 mt-1">
                    {sale.deliveryDate && (
                      <p className="text-[10px] text-purple-500 font-black uppercase">🚚 Entrega: {new Date(sale.deliveryDate).toLocaleDateString()}</p>
                    )}
                    {sale.billingDate && (
                      <p className="text-[10px] text-orange-600 font-black uppercase">💰 Venc: {new Date(sale.billingDate).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <button 
                  onClick={() => setSelectedSale(sale)}
                  className="flex-1 md:flex-none bg-white text-slate-700 border-2 border-slate-100 px-4 py-2 rounded-xl text-xs font-black uppercase hover:border-purple-700 transition-all"
                >Ver</button>
                <button 
                  onClick={() => printThermalReceipt(sale)}
                  className="flex-1 md:flex-none bg-purple-100 text-purple-700 px-4 py-2 rounded-xl text-xs font-black uppercase hover:bg-purple-700 hover:text-white transition-all shadow-sm"
                >Imprimir</button>
              </div>
            </div>
          ))}
          {filteredSales.length === 0 && (
            <div className="py-20 text-center text-slate-400 font-black italic uppercase">Nenhum pedido encontrado.</div>
          )}
        </div>
      </section>
    </div>
  );
};

export default OrderMirror;
