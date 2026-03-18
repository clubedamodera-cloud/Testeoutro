import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { db } from '../db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Package, Truck, CheckCircle2, Lock, ArrowRight, MapPin, Clock, ShieldCheck } from 'lucide-react';

// Interface atualizada para bater com seu types.ts
interface Order {
    orderId: string | number;
    status: string;
    deliveryStatus?: 'pago' | 'enviado' | 'transito' | 'entregue';
    user?: { cpf?: string };
    shippingInfo?: { email: string };
    [key: string]: any;
}

const StatusStep: React.FC<{ title: string; description: string; isActive: boolean; isCompleted: boolean; isLast?: boolean; }> = ({ title, description, isActive, isCompleted, isLast = false }) => (
    <div className="flex items-start">
        <div className="flex flex-col items-center mr-4">
            {/* Círculo do Status com brilho se estiver ativo */}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-700 shadow-2xl ${
                isCompleted || isActive 
                ? 'bg-blue-600 shadow-blue-500/40 scale-110 border-none' 
                : 'bg-gray-900 border border-white/10'
            }`}>
                {isCompleted ? (
                    <CheckCircle2 size={20} className="text-white" strokeWidth={3} />
                ) : (
                    <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-blue-300 animate-pulse' : 'bg-gray-700'}`}></div>
                )}
            </div>
            {/* Linha Conectora */}
            {!isLast && (
                <div className={`w-1 h-16 transition-all duration-1000 ${isCompleted ? 'bg-blue-600' : 'bg-gray-800'}`}></div>
            )}
        </div>
        <div className="pb-8">
            <h4 className={`font-black uppercase italic tracking-tighter text-sm transition-colors duration-500 ${
                isActive || isCompleted ? 'text-blue-500' : 'text-gray-600'
            }`}>
                {title}
            </h4>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.15em] leading-tight mt-1">
                {description}
            </p>
        </div>
    </div>
);

const TrackingOrder: React.FC = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const userOrders = useLiveQuery(async () => {
        if (!currentUser?.cpf) return [];
        const cleanCpf = currentUser.cpf.replace(/\D/g, '');
        const all = await db.orders.toArray() as Order[];
        // Filtra por CPF ou Email para garantir que o cliente veja o pedido
        return all.filter(o => 
            (o.user?.cpf || "").replace(/\D/g, '') === cleanCpf || 
            (o.shippingInfo?.email === currentUser.email)
        );
    }, [currentUser]);

    // TELA DE BLOQUEIO (Não logado)
    if (!currentUser) {
        return (
            <div className="container mx-auto px-4 py-20 min-h-[80vh] flex items-center justify-center">
                <div className="max-w-md w-full bg-white/5 p-10 rounded-[40px] border border-white/10 shadow-2xl text-center backdrop-blur-xl">
                    <div className="w-20 h-20 bg-blue-600/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-blue-500/20 shadow-inner">
                        <Lock className="text-blue-500" size={32} />
                    </div>
                    <h1 className="text-3xl font-black uppercase italic tracking-tighter text-black mb-4">
                        Acesso Restrito
                    </h1>
                    <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mb-8 leading-relaxed">
                        Faça login para rastrear suas encomendas Iphone Store em tempo real.
                    </p>
                    <button 
                        onClick={() => navigate('/area-do-cliente')}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase italic py-5 rounded-[20px] transition-all flex items-center justify-center group shadow-lg shadow-blue-600/20 active:scale-95"
                    >
                        Entrar na Iphone Store Area <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-16 min-h-screen">
            <div className="max-w-2xl mx-auto">
                <header className="text-center mb-16">
                    <span className="text-blue-500 text-[10px] font-black uppercase tracking-[0.4em]">Logística Iphone Store</span>
                    <h1 className="text-5xl font-black uppercase italic tracking-tighter text-black mt-2">
                        Rastreio
                    </h1>
                </header>

                {!userOrders || userOrders.length === 0 ? (
                    <div className="bg-white/5 p-16 rounded-[40px] border-2 border-dashed border-white/5 text-center backdrop-blur-sm">
                        <div className="bg-gray-800/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Clock className="text-gray-600" size={40} />
                        </div>
                        <p className="text-gray-500 font-black uppercase italic tracking-widest text-sm">Sem encomendas ativas no seu CPF.</p>
                        <Link to="/" className="inline-block mt-8 text-blue-500 font-black uppercase italic text-[10px] tracking-widest hover:text-white transition-colors">
                            Explorar Novos Produtos →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-10">
                        {userOrders.map((order) => (
                            <div key={order.orderId} className="bg-gradient-to-br from-gray-900 to-black p-8 rounded-[40px] border border-white/10 shadow-2xl overflow-hidden relative group">
                                {/* Detalhe visual de fundo */}
                                <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity">
                                    <Truck size={120} />
                                </div>

                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 relative z-10">
                                    <div className="flex items-center gap-5">
                                        <div className="bg-blue-600 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/20">
                                            <Package className="text-white" size={28} />
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.2em]">Order Ref</p>
                                            <h2 className="text-xl font-black italic text-white uppercase tracking-tighter">
                                                #{order.orderId.toString().slice(-8)}
                                            </h2>
                                        </div>
                                    </div>
                                    <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/5">
                                        <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Transporte por</p>
                                        <p className="text-blue-400 font-black text-xs italic uppercase tracking-tighter">Iphone Store Premium</p>
                                    </div>
                                </div>

                                <div className="ml-4 relative z-10">
                                    <StatusStep 
                                        title="Pagamento Confirmado" 
                                        description="Sua compra foi aprovada e já está em processamento." 
                                        isCompleted={order.status === 'Aprovado' || order.status === 'aprovado'} 
                                        isActive={order.status === 'Aprovado' && !order.deliveryStatus} 
                                    />
                                    <StatusStep 
                                        title="Objeto em Trânsito" 
                                        description="O pacote saiu do centro de distribuição Iphone Store." 
                                        isCompleted={['enviado', 'transito', 'entregue'].includes(order.deliveryStatus || '')} 
                                        isActive={order.deliveryStatus === 'transito' || order.deliveryStatus === 'enviado'} 
                                    />
                                    <StatusStep 
                                        title="Entregue com Sucesso" 
                                        description="O produto foi entregue no endereço cadastrado." 
                                        isCompleted={order.deliveryStatus === 'entregue'} 
                                        isActive={order.deliveryStatus === 'entregue'} 
                                        isLast={true}
                                    />
                                </div>

                                <div className="mt-6 pt-6 border-t border-white/5 flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-green-500/50">
                                        <ShieldCheck size={14} />
                                        <span className="text-[8px] font-black uppercase tracking-widest">Proteção ao Consumidor Ativa</span>
                                    </div>
                                    <Link to={`/ajuda/${order.orderId}`} className="text-[8px] font-black uppercase tracking-widest text-gray-600 hover:text-white transition-colors">
                                        Precisa de ajuda?
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TrackingOrder;