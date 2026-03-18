import React, { createContext, useState, useEffect, ReactNode, useContext, useCallback } from 'react';
import { Product, Order, Coupon, Staff, ContactMessage, Category } from '../types';
import { MOCK_PRODUCTS, MOCK_COUPONS, MOCK_STAFF, MOCK_MESSAGES } from '../constants';
import { db } from '../db';
import LimitModal from '../components/LimitModal';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-iphone', name: 'iPhone', slug: 'iphone' },
  { id: 'cat-ipad', name: 'iPad', slug: 'ipad' },
  { id: 'cat-macbook', name: 'MacBook', slug: 'macbook' },
  { id: 'cat-acessorios', name: 'Acessórios', slug: 'acessorios' }
];

interface StoreContextType {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  categories: Category[];
  staff: Staff[];
  messages: ContactMessage[];
  clienteNome: string | null;
  limiteAprovado: number;
  isLimitModalOpen: boolean;
  showConsultModal: (total?: number) => void;
  atualizarConsultaCredito: (nome: string, cpf: string, limite?: number) => void;
  updateProduct: (product: Product) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  addOrder: (order: Order) => Promise<void>;
  updateOrderStatus: (orderId: string, status: string, trackingCode?: string) => Promise<void>;
  updateCoupon: (coupon: Coupon) => void;
  addCoupon: (coupon: Coupon) => void;
  deleteCoupon: (couponId: string) => void;
  useCoupon: (couponCode: string) => void;
  addCategory: (category: Category) => void;
  updateCategory: (category: Category) => void;
  deleteCategory: (categoryId: string) => void;
  addMessage: (message: Omit<ContactMessage, 'id' | 'date'>) => void;
  deleteMessage: (messageId: number) => void;
  checkLimit: (currentTotal: number, newAmount: number) => Promise<boolean>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        const parsed = JSON.parse(item);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : parsed;
      }
      return initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(storedValue));
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
};

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useLocalStorage<Product[]>('store_products', MOCK_PRODUCTS);
  const [coupons, setCoupons] = useLocalStorage<Coupon[]>('store_coupons', MOCK_COUPONS);
  const [categories, setCategories] = useLocalStorage<Category[]>('store_categories', DEFAULT_CATEGORIES);
  const [staff, setStaff] = useLocalStorage<Staff[]>('store_staff', MOCK_STAFF);
  const [messages, setMessages] = useLocalStorage<ContactMessage[]>('store_messages', MOCK_MESSAGES);
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLimitModalOpen, setIsLimitModalOpen] = useState(false);
  const [modalData, setModalData] = useState({ total: 0, limite: 0, msg: "" });

  const [clienteNome, setClienteNome] = useState<string | null>(localStorage.getItem('cliente_nome'));
  
  const calcularLimiteFixo = (cpf: string) => {
    const nums = cpf.replace(/\D/g, '');
    if (nums.length !== 11) return 0;
    const seed = parseInt(nums.substring(0, 5)) + parseInt(nums.substring(5, 10));
    return 4200 + (seed % 8301);
  };

  const [limiteAprovado, setLimiteAprovado] = useState<number>(() => {
    const cpf = localStorage.getItem('cliente_cpf');
    return cpf ? calcularLimiteFixo(cpf) : 0;
  });

  const showConsultModal = useCallback((total: number = 0) => {
    setModalData({
      total,
      limite: limiteAprovado,
      msg: limiteAprovado === 0 
        ? "Por favor, consulte seu limite de crédito informando seu CPF para prosseguir." 
        : "Verifique os detalhes da sua compra abaixo."
    });
    setIsLimitModalOpen(true);
  }, [limiteAprovado]);

  const atualizarConsultaCredito = useCallback((nome: string, cpf: string) => {
    const novoLimite = calcularLimiteFixo(cpf);
    localStorage.setItem('cliente_nome', nome);
    localStorage.setItem('cliente_cpf', cpf);
    localStorage.setItem('cliente_limite', novoLimite.toString());
    setClienteNome(nome);
    setLimiteAprovado(novoLimite);
    setIsLimitModalOpen(false);
  }, []);

  useEffect(() => {
    const loadOrders = async () => {
      const allOrders = await db.orders.reverse().toArray();
      setOrders(allOrders as any);
    };
    loadOrders();
  }, []);

  const checkLimit = useCallback(async (currentCartTotal: number, addedValue: number): Promise<boolean> => {
    const savedCpf = localStorage.getItem('cliente_cpf');
    const totalComNovoItem = currentCartTotal + addedValue;
    
    if (!savedCpf) {
      showConsultModal(totalComNovoItem);
      return false;
    }

    const limiteNumerico = calcularLimiteFixo(savedCpf);

    const pedidosPendentes = await db.orders
      .where('status')
      .equals('Pendente')
      .toArray();
    
    const temPendencia = pedidosPendentes.some((o: any) => o.user?.cpf === savedCpf);

    if (temPendencia) {
      setModalData({ 
        total: totalComNovoItem, 
        limite: limiteNumerico, 
        msg: "Você possui um pedido com pagamento pendente. Conclua-o antes de realizar novas compras." 
      });
      setIsLimitModalOpen(true);
      return false;
    }

    if (totalComNovoItem > limiteNumerico) {
      setModalData({ 
        total: totalComNovoItem, 
        limite: limiteNumerico, 
        // CORREÇÃO: Adicionado minimumFractionDigits para exibir centavos
        msg: `Limite insuficiente. Seu limite disponível é de ${limiteNumerico.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 })}.` 
      });
      setIsLimitModalOpen(true);
      return false;
    }

    return true;
  }, [showConsultModal]);

  const updateProduct = useCallback((updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  }, [setProducts]);

  const addProduct = useCallback((newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev]);
  }, [setProducts]);

  const deleteProduct = useCallback((productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  }, [setProducts]);

  const addOrder = useCallback(async (newOrder: Order) => {
    const savedCpf = localStorage.getItem('cliente_cpf');
    const limit = savedCpf ? calcularLimiteFixo(savedCpf) : 0;

    if (newOrder.total > limit) {
      setModalData({ total: newOrder.total, limite: limit, msg: "O total do pedido excede seu limite disponível." });
      setIsLimitModalOpen(true);
      throw new Error("Limite insuficiente no CPF");
    }

    await db.orders.add(newOrder as any);
    setOrders(prev => [newOrder, ...prev]);

    setProducts(prevProducts => {
      return prevProducts.map(p => {
        const item = newOrder.items.find(i => i.id === p.id);
        if (item) {
          return {
            ...p,
            salesCount: (p.salesCount || 0) + item.quantity,
            stock: Math.max(0, p.stock - item.quantity)
          };
        }
        return p;
      });
    });
  }, [setProducts]);

  const updateOrderStatus = useCallback(async (orderId: string, status: string, trackingCode?: string) => {
    try {
      const updateData: any = { status };
      if (trackingCode !== undefined) updateData.trackingCode = trackingCode;
      
      await db.orders.update(orderId, updateData);
      setOrders(prev => prev.map(o => o.orderId === orderId ? { ...o, ...updateData } : o));
    } catch (error) {
      console.error("Falha ao atualizar pedido:", error);
    }
  }, []);

  const addCategory = useCallback((cat: Category) => setCategories(prev => [...prev, cat]), [setCategories]);
  const updateCategory = useCallback((updated: Category) => setCategories(prev => prev.map(c => c.id === updated.id ? updated : c)), [setCategories]);
  const deleteCategory = useCallback((id: string) => setCategories(prev => prev.filter(c => c.id !== id)), [setCategories]);

  const addCoupon = useCallback((c: Coupon) => setCoupons(prev => [c, ...prev]), [setCoupons]);
  const updateCoupon = useCallback((u: Coupon) => setCoupons(prev => prev.map(c => c.id === u.id ? u : c)), [setCoupons]);
  const deleteCoupon = useCallback((id: string) => setCoupons(prev => prev.filter(c => c.id !== id)), [setCoupons]);

  const useCoupon = useCallback((code: string) => {
    setCoupons(prev => prev.map(c => c.code.toUpperCase() === code.toUpperCase() ? { ...c, usedCount: c.usedCount + 1 } : c));
  }, [setCoupons]);

  const addMessage = useCallback((data: Omit<ContactMessage, 'id' | 'date'>) => {
    const msg: ContactMessage = { ...data, id: Date.now(), date: new Date().toISOString() };
    setMessages(prev => [msg, ...prev]);
  }, [setMessages]);

  const deleteMessage = useCallback((id: number) => setMessages(prev => prev.filter(m => m.id !== id)), [setMessages]);

  return (
    <StoreContext.Provider value={{
      products, orders, coupons, categories, staff, messages,
      clienteNome, limiteAprovado, isLimitModalOpen, showConsultModal,
      atualizarConsultaCredito, updateProduct, addProduct, deleteProduct,
      addOrder, updateOrderStatus, updateCoupon, addCoupon, deleteCoupon,
      useCoupon, addCategory, updateCategory, deleteCategory, addMessage, deleteMessage,
      checkLimit
    }}>
      {children}
      <LimitModal
        isOpen={isLimitModalOpen}
        onClose={() => {
            setIsLimitModalOpen(false);
            // CORREÇÃO: Volta para a home quando clica em entendido/fechar
            window.location.href = '/';
        }}
        total={modalData.total}
        limite={modalData.limite}
        message={modalData.msg}
      />
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) throw new Error('useStore must be used within a StoreProvider');
  return context;
};