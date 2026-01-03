
import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Layout from './components/Layout';
import Sales from './components/Sales';
import Products from './components/Products';
import Clients from './components/Clients';
import Users from './components/Users';
import OrderMirror from './components/OrderMirror';
import Pending from './components/Pending';
import Reports from './components/Reports';
import Commissions from './components/Commissions';
import { Tab, Product, Client, Sale, User, CommissionPayment } from './types';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.VENDAS);
  
  const [products, setProducts] = useState<Product[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [commissionPayments, setCommissionPayments] = useState<CommissionPayment[]>([]);
  const [users, setUsers] = useState<User[]>([
    { id: '1', username: 'admin', password: '123', role: 'admin' }
  ]);

  useEffect(() => {
    const storedSales = localStorage.getItem('ru_sales');
    const storedProducts = localStorage.getItem('ru_products');
    const storedClients = localStorage.getItem('ru_clients');
    const storedUsers = localStorage.getItem('ru_users');
    const storedPayments = localStorage.getItem('ru_comm_payments');
    
    if (storedSales) setSales(JSON.parse(storedSales));
    if (storedProducts) setProducts(JSON.parse(storedProducts));
    else setProducts([
        { id: '1', name: 'Amanteigado Capricche Côco 288g', price: 5.50, stock: 100, minStock: 20, category: 'Biscoitos', commission: 0.25 },
        { id: '2', name: 'Leite Condensado Piracanjuba 395g', price: 6.90, stock: 50, minStock: 10, category: 'Doces', commission: 0.10 },
    ]);
    if (storedClients) setClients(JSON.parse(storedClients));
    if (storedUsers) setUsers(JSON.parse(storedUsers));
    if (storedPayments) setCommissionPayments(JSON.parse(storedPayments));
  }, []);

  useEffect(() => {
    localStorage.setItem('ru_sales', JSON.stringify(sales));
    localStorage.setItem('ru_products', JSON.stringify(products));
    localStorage.setItem('ru_clients', JSON.stringify(clients));
    localStorage.setItem('ru_users', JSON.stringify(users));
    localStorage.setItem('ru_comm_payments', JSON.stringify(commissionPayments));
  }, [sales, products, clients, users, commissionPayments]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setActiveTab(Tab.VENDAS);
  };
  const handleLogout = () => setCurrentUser(null);

  const addSale = (sale: Sale) => {
    setSales(prev => [sale, ...prev]);
    setProducts(prevProducts => prevProducts.map(p => {
      const saleItem = sale.items.find(si => si.productId === p.id);
      if (saleItem) {
        return { ...p, stock: Math.max(0, p.stock - saleItem.quantity) };
      }
      return p;
    }));
  };

  const updateSale = (updatedSale: Sale) => {
    setSales(prev => prev.map(s => s.id === updatedSale.id ? updatedSale : s));
  };

  const addProduct = (product: Product) => setProducts(prev => [product, ...prev]);
  const updateProduct = (updatedProduct: Product) => setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  const deleteProduct = (id: string) => {
    if (window.confirm('Excluir este produto permanentemente?')) setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addClient = (client: Client) => setClients(prev => [client, ...prev]);
  const updateClient = (updatedClient: Client) => setClients(prev => prev.map(c => c.id === updatedClient.id ? updatedClient : c));

  const addUser = (user: User) => setUsers(prev => [user, ...prev]);
  const updateUser = (updatedUser: User) => {
    setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    if (currentUser && currentUser.id === updatedUser.id) {
      setCurrentUser(updatedUser);
    }
  };
  const deleteUser = (id: string) => setUsers(prev => prev.filter(u => u.id !== id));

  const addCommissionPayment = (payment: CommissionPayment) => {
    setCommissionPayments(prev => [payment, ...prev]);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} users={users} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case Tab.VENDAS:
        return <Sales products={products} clients={clients} sales={sales} commissionPayments={commissionPayments} currentUser={currentUser} onAddSale={addSale} />;
      case Tab.PENDENCIAS:
        return <Pending sales={sales} onUpdateSale={updateSale} currentUser={currentUser} />;
      case Tab.PRODUTOS:
        return <Products products={products} onAddProduct={addProduct} onUpdateProduct={updateProduct} onDeleteProduct={deleteProduct} />;
      case Tab.CLIENTES:
        return <Clients clients={clients} onAddClient={addClient} onUpdateClient={updateClient} currentUser={currentUser} />;
      case Tab.USUARIOS:
        return <Users users={users} onAddUser={addUser} onUpdateUser={updateUser} onDeleteUser={deleteUser} />;
      case Tab.RELATORIOS:
        return <Reports sales={sales} />;
      case Tab.COMISSOES:
        return <Commissions sales={sales} users={users} commissionPayments={commissionPayments} onAddPayment={addCommissionPayment} />;
      case Tab.ESPELHO:
        return <OrderMirror sales={sales} currentUser={currentUser} />;
      default:
        return <div className="text-center p-20 text-slate-400">Acesso negado ou página inexistente.</div>;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      currentUser={currentUser} 
      onLogout={handleLogout}
      onUpdateUser={updateUser}
    >
      {renderContent()}
    </Layout>
  );
};

export default App;
