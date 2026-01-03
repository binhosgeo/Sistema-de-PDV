
import React, { useState } from 'react';
import { Product, Sale, SaleItem, Client, PaymentMethod, User, CommissionPayment } from '../types';

interface SalesProps {
  products: Product[];
  clients: Client[];
  sales: Sale[];
  commissionPayments: CommissionPayment[];
  currentUser: User;
  onAddSale: (sale: Sale) => void;
}

const Sales: React.FC<SalesProps> = ({ products, clients, sales, commissionPayments, currentUser, onAddSale }) => {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedClientId, setSelectedClientId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('À Vista (Dinheiro/PIX)');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [billingDate, setBillingDate] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [lastSaleId, setLastSaleId] = useState<string | null>(null);

  const earnedCommission = sales
    .filter(s => s.vendorId === currentUser.id)
    .reduce((acc, sale) => {
      const saleComm = sale.items.reduce((itemAcc, item) => itemAcc + (item.commission * item.quantity), 0);
      return acc + saleComm;
    }, 0);

  const paidCommission = commissionPayments
    .filter(p => p.vendorId === currentUser.id)
    .reduce((acc, p) => acc + p.amount, 0);

  const balance = earnedCommission - paidCommission;

  const filteredClients = currentUser.role === 'admin' 
    ? clients 
    : clients.filter(c => c.createdBy === currentUser.id);

  const maxBillingDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  };

  const addToCart = () => {
    const product = products.find(p => p.id === selectedProductId);
    if (!product) return;

    const newItem: SaleItem = {
      productId: product.id,
      productName: product.name,
      quantity,
      price: product.price,
      commission: product.commission
    };

    setCart([...cart, newItem]);
    setSelectedProductId('');
    setQuantity(1);
  };

  const handleFinishSale = () => {
    if (cart.length === 0) {
      alert("Adicione itens ao carrinho!");
      return;
    }

    if (paymentMethod === 'Prazo') {
      if (!selectedClientId) {
        alert("ERRO: Venda a prazo permitida apenas para clientes cadastrados.");
        return;
      }
      if (!billingDate) {
        alert("Por favor, selecione a data de cobrança.");
        return;
      }
    }
    
    const client = clients.find(c => c.id === selectedClientId);
    const clientName = client ? client.fullName : 'Consumidor Final';
    const clientTradeName = client ? client.tradeName : '';
    const clientDoc = client ? (client.cpf || client.cnpj) : '';

    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const saleId = Math.random().toString(36).substr(2, 6).toUpperCase();
    
    const newSale: Sale = {
      id: saleId,
      date: new Date().toLocaleDateString(),
      timestamp: Date.now(),
      vendor: currentUser.username,
      vendorId: currentUser.id,
      clientId: selectedClientId || 'walk-in',
      clientName,
      clientTradeName,
      clientDoc,
      paymentMethod,
      status: paymentMethod === 'Prazo' ? 'Pendente' : 'Pago',
      items: cart,
      total,
      deliveryDate,
      deliveryLocation,
      billingDate: paymentMethod === 'Prazo' ? billingDate : undefined
    };

    onAddSale(newSale);
    setCart([]);
    setSelectedClientId('');
    setPaymentMethod('À Vista (Dinheiro/PIX)');
    setDeliveryDate('');
    setBillingDate('');
    setDeliveryLocation('');
    setLastSaleId(saleId);

    setTimeout(() => setLastSaleId(null), 10000);
  };

  const recentSales = currentUser.role === 'admin' 
    ? sales 
    : sales.filter(s => s.vendorId === currentUser.id);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-purple-600">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Gerado</p>
          <p className="text-xl font-black text-slate-800">R$ {earnedCommission.toFixed(2)}</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-green-500">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Recebido</p>
          <p className="text-xl font-black text-slate-800">R$ {paidCommission.toFixed(2)}</p>
        </div>
        <div className="bg-purple-700 p-6 rounded-2xl shadow-lg text-white">
          <p className="text-[10px] font-black opacity-80 uppercase tracking-widest">Saldo a Receber</p>
          <p className="text-2xl font-black">R$ {balance.toFixed(2)}</p>
        </div>
      </div>

      {lastSaleId && (
        <div className="bg-green-100 border-2 border-green-500 p-4 rounded-2xl flex justify-between items-center shadow-lg animate-bounce no-print">
           <div className="flex items-center gap-3">
              <span className="text-2xl">🎉</span>
              <div>
                <p className="font-black text-green-900">Venda #{lastSaleId} Concluída!</p>
                <p className="text-xs font-bold text-green-700 uppercase">Vá em 'Espelho' para imprimir.</p>
              </div>
           </div>
        </div>
      )}

      <section className="bg-white rounded-2xl shadow-xl border border-purple-100 p-8 no-print">
        <h2 className="text-3xl font-extrabold text-slate-900 mb-8 tracking-tight">Nova Venda</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">Cliente</label>
            <select 
              value={selectedClientId}
              onChange={(e) => {
                setSelectedClientId(e.target.value);
                if (!e.target.value && paymentMethod === 'Prazo') {
                  setPaymentMethod('À Vista (Dinheiro/PIX)');
                }
              }}
              className="w-full px-5 py-3 rounded-xl border-2 border-purple-100 focus:border-purple-600 focus:ring-0 outline-none bg-white text-black font-bold text-lg transition-all"
            >
              <option value="" className="text-slate-400">Consumidor Final (Apenas à Vista)</option>
              {filteredClients.map(c => (
                <option key={c.id} value={c.id} className="text-black">
                  #{c.id.slice(-4)} - {c.tradeName || 'S/ Fantasia'} - {c.fullName}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">Forma de Pagamento</label>
            <select 
              value={paymentMethod}
              onChange={(e) => {
                const method = e.target.value as PaymentMethod;
                if (method === 'Prazo' && !selectedClientId) {
                  alert("Venda a prazo disponível apenas para clientes cadastrados.");
                  return;
                }
                setPaymentMethod(method);
                if (method !== 'Prazo') setBillingDate('');
              }}
              className="w-full px-5 py-3 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none bg-white text-purple-700 font-extrabold text-lg transition-all"
            >
              <option value="À Vista (Dinheiro/PIX)">À Vista</option>
              <option value="Cartão de Débito">Cartão de Débito</option>
              <option value="Cartão de Crédito">Cartão de Crédito</option>
              <option value="Prazo">A Prazo (Requer Cliente)</option>
            </select>
          </div>

          {paymentMethod === 'Prazo' && (
            <div className="animate-in fade-in slide-in-from-left-4">
              <label className="block text-sm font-bold text-orange-600 mb-2 ml-1">Data de Cobrança (Máx 15 dias)</label>
              <input 
                type="date"
                value={billingDate}
                min={new Date().toISOString().split('T')[0]}
                max={maxBillingDate()}
                onChange={(e) => setBillingDate(e.target.value)}
                className="w-full px-5 py-3 rounded-xl border-2 border-orange-200 focus:border-orange-600 outline-none bg-white text-black font-bold"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">Data de Entrega</label>
            <input 
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full px-5 py-3 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none bg-white text-black font-bold"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-bold text-slate-600 mb-2 ml-1">Local de Entrega</label>
            <input 
              type="text"
              value={deliveryLocation}
              onChange={(e) => setDeliveryLocation(e.target.value)}
              placeholder="Endereço ou Ponto de Referência"
              className="w-full px-5 py-3 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none bg-white text-black font-bold"
            />
          </div>
        </div>

        <div className="bg-[#FAF9FF] border-2 border-purple-50 rounded-2xl p-6">
          <h3 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
            <span className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center text-purple-700 text-sm">🛒</span>
            Itens do Pedido
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-purple-400 uppercase tracking-widest mb-2 ml-1">Produto</label>
              <select 
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none bg-white text-black font-bold"
              >
                <option value="">Selecione...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id} disabled={p.stock <= 0}>
                    {p.name} - R$ {p.price.toFixed(2)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-purple-400 uppercase tracking-widest mb-2 ml-1">Qtd</label>
              <input 
                type="number" 
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                min="1"
                className="w-full px-4 py-3 rounded-xl border-2 border-purple-100 focus:border-purple-600 outline-none text-black font-bold bg-white"
              />
            </div>
            <button 
              onClick={addToCart}
              className="w-full bg-slate-900 text-white font-black py-3.5 rounded-xl hover:bg-purple-700 transition-all shadow-lg active:scale-95"
            >
              ADICIONAR
            </button>
          </div>

          <div className="mt-8 border-t-2 border-purple-50 pt-6">
            {cart.length > 0 && (
              <div className="space-y-3">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center bg-white p-4 rounded-xl border-2 border-purple-50">
                    <div>
                        <span className="font-black text-slate-900">{item.productName}</span>
                        <p className="text-xs font-bold text-purple-500">{item.quantity} un x R$ {item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="font-black text-purple-700">R$ {(item.price * item.quantity).toFixed(2)}</span>
                        <button onClick={() => setCart(cart.filter((_, i) => i !== idx))} className="text-red-500 font-bold">✕</button>
                    </div>
                  </div>
                ))}
                
                <div className="flex flex-col md:flex-row justify-between items-center pt-8 gap-6">
                  <div className="bg-purple-700 p-6 rounded-2xl text-white shadow-xl w-full md:w-auto">
                    <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Total Venda</p>
                    <span className="text-3xl font-black">R$ {cart.reduce((a, b) => a + (b.price * b.quantity), 0).toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={handleFinishSale}
                    className="w-full md:w-auto bg-green-600 text-white px-12 py-5 rounded-2xl font-black text-xl hover:bg-green-700 transition-all shadow-xl active:scale-95"
                  >
                    CONCLUIR PEDIDO
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-purple-50 p-6 no-print">
        <h2 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">Vendas Recentes</h2>
        <div className="space-y-3">
          {recentSales.slice(0, 5).map(sale => (
            <div key={sale.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 border-2 border-slate-50 rounded-2xl">
                <div>
                  <span className="text-sm font-black text-slate-900">#{sale.id}</span>
                  <p className="text-xs font-bold text-slate-500 uppercase">{sale.clientName} • {sale.paymentMethod}</p>
                  {sale.billingDate && (
                    <p className="text-[10px] text-orange-600 font-bold">Cobrança em: {new Date(sale.billingDate).toLocaleDateString()}</p>
                  )}
                </div>
                <div className="text-right">
                   <span className="font-black text-purple-700 text-lg">R$ {sale.total.toFixed(2)}</span>
                   <p className="text-[10px] font-bold text-slate-400">{sale.date}</p>
                </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Sales;
