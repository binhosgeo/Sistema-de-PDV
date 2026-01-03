
import React, { useState, useRef } from 'react';
import { Product } from '../types';

interface ProductsProps {
  products: Product[];
  onAddProduct: (p: Product) => void;
  onUpdateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
}

const Products: React.FC<ProductsProps> = ({ products, onAddProduct, onUpdateProduct, onDeleteProduct }) => {
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    price: '',
    stock: '',
    minStock: '',
    category: '',
    commission: '0',
    imageUrl: ''
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setFormData({ ...formData, imageUrl: base64String });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditClick = (product: Product) => {
    setFormData({
      id: product.id,
      name: product.name,
      price: product.price.toString(),
      stock: product.stock.toString(),
      minStock: product.minStock.toString(),
      category: product.category,
      commission: product.commission.toString(),
      imageUrl: product.imageUrl || ''
    });
    setImagePreview(product.imageUrl || null);
    setIsEditing(true);
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteClick = (id: string) => {
    if (isEditing && formData.id === id) {
      resetForm();
    }
    onDeleteProduct(id);
  };

  const resetForm = () => {
    setFormData({ id: '', name: '', price: '', stock: '', minStock: '', category: '', commission: '0', imageUrl: '' });
    setImagePreview(null);
    setIsEditing(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productData: Product = {
      id: isEditing ? formData.id : Date.now().toString(),
      name: formData.name,
      price: Number(formData.price),
      stock: Number(formData.stock),
      minStock: Number(formData.minStock),
      category: formData.category,
      commission: Number(formData.commission),
      imageUrl: formData.imageUrl
    };

    if (isEditing) {
      onUpdateProduct(productData);
    } else {
      onAddProduct(productData);
    }
    
    resetForm();
  };

  return (
    <div className="space-y-8">
      <section ref={formRef} className="bg-white rounded-2xl shadow-xl border border-purple-50 p-8">
        <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">
          {isEditing ? 'Editar Produto' : 'Cadastrar Produto'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Nome do Produto</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 focus:outline-none bg-white text-black font-black text-lg shadow-sm"
                placeholder="Ex: Amanteigado Capricche"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Preço de Venda (R$)</label>
              <input 
                type="number" 
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 focus:outline-none bg-white text-black font-black text-lg shadow-sm"
                placeholder="0,00"
                step="0.01"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Quantidade em Estoque</label>
              <input 
                type="number" 
                value={formData.stock}
                onChange={(e) => setFormData({...formData, stock: e.target.value})}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 focus:outline-none bg-white text-black font-black text-lg shadow-sm"
                placeholder="0"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Aviso de Estoque Mínimo</label>
              <input 
                type="number" 
                value={formData.minStock}
                onChange={(e) => setFormData({...formData, minStock: e.target.value})}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 focus:outline-none bg-white text-black font-black text-lg shadow-sm"
                placeholder="0"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Categoria</label>
              <input 
                type="text" 
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 focus:outline-none bg-white text-black font-black text-lg shadow-sm"
                placeholder="Ex: Biscoitos"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Comissão (R$ por Unidade)</label>
              <input 
                type="number" 
                value={formData.commission}
                onChange={(e) => setFormData({...formData, commission: e.target.value})}
                className="w-full px-5 py-4 rounded-xl border-2 border-purple-100 focus:border-purple-600 focus:outline-none bg-white text-black font-black text-lg shadow-sm"
                placeholder="0"
                step="0.01"
              />
            </div>
          </div>
          
          <div className="border-t-2 border-purple-50 pt-8">
            <p className="text-sm font-black text-slate-900 mb-4 uppercase tracking-wider flex items-center gap-2">
              <span className="w-6 h-6 bg-purple-100 rounded flex items-center justify-center text-purple-700 text-xs">🖼️</span>
              Imagem do Produto
            </p>
            
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex-1 space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-purple-400 uppercase tracking-[0.2em] mb-2 ml-1">Link da Web</label>
                  <input 
                    type="text" 
                    value={formData.imageUrl.startsWith('data:') ? '' : formData.imageUrl}
                    onChange={(e) => {
                      setFormData({...formData, imageUrl: e.target.value});
                      setImagePreview(e.target.value);
                    }}
                    className="w-full px-5 py-3 rounded-xl border-2 border-purple-100 focus:border-purple-600 focus:outline-none bg-white text-black font-bold text-base"
                    placeholder="https://suaimagem.com/foto.jpg"
                  />
                </div>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t-2 border-purple-50"></div>
                  </div>
                  <div className="relative flex justify-center text-[10px] font-black uppercase">
                    <span className="bg-white px-4 text-slate-300">Ou faça upload</span>
                  </div>
                </div>

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer border-2 border-dashed border-purple-200 rounded-2xl p-8 hover:border-purple-400 hover:bg-purple-50 transition-all text-center group"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden" 
                    accept="image/*"
                  />
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    </div>
                    <span className="text-sm font-black text-slate-600">Procurar Arquivo</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">PNG, JPG ou GIF</span>
                  </div>
                </div>
              </div>

              {/* Preview Area */}
              <div className="w-full md:w-60 h-60 bg-slate-50 border-4 border-purple-50 rounded-2xl flex items-center justify-center overflow-hidden shrink-0 shadow-inner relative">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" onError={() => setImagePreview(null)} />
                ) : (
                  <div className="text-slate-200 flex flex-col items-center">
                    <svg className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-[10px] mt-2 font-black uppercase tracking-widest text-slate-300">Sem Imagem</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              type="submit"
              className={`flex-1 ${isEditing ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-purple-700 hover:bg-purple-800'} text-white font-black py-5 rounded-2xl transition-all shadow-xl active:scale-[0.98] text-lg uppercase tracking-wider`}
            >
              {isEditing ? '✓ Atualizar Informações' : '+ Cadastrar no Sistema'}
            </button>
            {isEditing && (
              <button 
                type="button"
                onClick={resetForm}
                className="px-10 bg-slate-100 text-slate-500 font-black py-5 rounded-2xl hover:bg-slate-200 transition-all shadow-sm active:scale-[0.98] uppercase text-sm"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="bg-white rounded-2xl shadow-sm border border-purple-50 p-8">
        <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
          <span className="w-2 h-8 bg-purple-700 rounded-full"></span>
          Lista de Produtos
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b-2 border-purple-50 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
                <th className="py-4 px-2">Foto</th>
                <th className="py-4 px-2">Identificação</th>
                <th className="py-4 px-2">Categoria</th>
                <th className="py-4 px-2 text-right">Valor</th>
                <th className="py-4 px-2 text-right">Saldo</th>
                <th className="py-4 px-2 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-400 font-black italic uppercase tracking-widest opacity-50">Nenhum produto cadastrado.</td>
                </tr>
              ) : (
                products.map(p => (
                  <tr key={p.id} className="border-b border-slate-50 hover:bg-purple-50/30 transition-colors group">
                    <td className="py-5 px-2">
                      <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden flex items-center justify-center border-2 border-white shadow-sm group-hover:scale-110 transition-transform">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-[8px] text-slate-300 font-black uppercase text-center leading-tight">S/F</span>
                        )}
                      </div>
                    </td>
                    <td className="py-5 px-2">
                      <div className="font-black text-slate-900 text-base">{p.name}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">ID: {p.id}</div>
                    </td>
                    <td className="py-5 px-2">
                      <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">{p.category || 'Geral'}</span>
                    </td>
                    <td className="py-5 px-2 text-right font-black text-slate-900">R$ {p.price.toFixed(2)}</td>
                    <td className={`py-5 px-2 text-right font-black text-lg ${p.stock <= p.minStock ? 'text-red-600' : 'text-purple-700'}`}>
                      {p.stock}
                    </td>
                    <td className="py-5 px-2 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          type="button"
                          onClick={() => handleEditClick(p)}
                          className="w-10 h-10 flex items-center justify-center text-purple-600 hover:bg-purple-700 hover:text-white bg-purple-50 rounded-xl transition-all shadow-sm"
                          title="Editar"
                        >
                          ✎
                        </button>
                        <button 
                          type="button"
                          onClick={() => handleDeleteClick(p.id)}
                          className="w-10 h-10 flex items-center justify-center text-red-600 hover:bg-red-600 hover:text-white bg-red-50 rounded-xl transition-all shadow-sm"
                          title="Excluir"
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Products;
