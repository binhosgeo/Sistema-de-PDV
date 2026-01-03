
export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  minStock: number;
  category: string;
  commission: number;
  imageUrl?: string;
}

export interface Interaction {
  id: string;
  date: string;
  type: 'Telefone' | 'WhatsApp' | 'Visita' | 'Nota';
  description: string;
}

export type ClientStatus = 'Lead' | 'Negociação' | 'Ativo' | 'Recuperação' | 'Inativo';

export interface Client {
  id: string;
  fullName: string;
  tradeName: string;
  phone: string;
  email: string;
  cpf: string;
  cnpj: string;
  city: string;
  neighborhood: string;
  address: string;
  createdBy: string;
  status: ClientStatus;
  interactions: Interaction[];
  nextContactDate?: string;
}

export interface User {
  id: string;
  username: string;
  password?: string;
  role: 'admin' | 'vendor';
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  commission: number;
}

export type PaymentMethod = 'À Vista (Dinheiro/PIX)' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Prazo';
export type PaymentStatus = 'Pago' | 'Pendente';

export interface Sale {
  id: string;
  date: string;
  timestamp: number;
  vendor: string;
  vendorId: string;
  clientId: string;
  clientName: string;
  clientTradeName?: string;
  clientDoc?: string; // CPF ou CNPJ para a nota promissória
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  items: SaleItem[];
  total: number;
  deliveryDate?: string;
  deliveryLocation?: string;
  billingDate?: string; // Data de cobrança para vendas a prazo
}

export interface CommissionPayment {
  id: string;
  vendorId: string;
  vendorName: string;
  amount: number;
  date: string;
  timestamp: number;
  type: 'Parcial' | 'Total';
}

export enum Tab {
  VENDAS = 'vendas',
  PENDENCIAS = 'pendencias',
  PRODUTOS = 'produtos',
  CLIENTES = 'clientes',
  USUARIOS = 'usuarios',
  RELATORIOS = 'relatorios',
  COMISSOES = 'comissoes',
  ESPELHO = 'espelho'
}
