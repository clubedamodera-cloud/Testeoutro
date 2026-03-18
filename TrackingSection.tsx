import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { useAuth } from '../../context/AuthContext';
import { Package, Truck, CheckCircle2, Clock, MapPin } from 'lucide-react';

interface Order {
    orderId: string | number;
    status: string; // Status do pagamento (Aprovado)
    deliveryStatus?: 'pago' | 'enviado' | 'transito' | 'entregue'; // Status que você mudará na Dashboard
    user?: {
        cpf?: string;
    };
    [key: string]: any; 
}

const TrackingPage: React.FC = () => {
    const { currentUser } = useAuth();

    const approvedOrders = useLiveQuery(async () => {
        if (!currentUser?.cpf) return [];
        try {
            const userCpf = currentUser.cpf.replace(/\D/g, '');
            const all = await db.orders.toArray() as Order[];
            // Filtra apenas pedidos aprovados para este usuário
            return all.filter(o => 
                (o.user?.cpf || '').replace(/\D/g, '') === userCpf && 
                o.status === 'Aprovado'
            );
        } catch (error) {
            return [];
        }
    }, [currentUser]);

    // Função para definir qual etapa visual destacar baseada no banco de dados
    const getStepProgress = (status?: string) => {
        switch (status) {
            case 'entregue': return 3;
            case 'transito': return 2;
            case 'enviado': return 1;
            default: return 0; // 'pago'
        }
    };

    return (
        <div className="w-full animate-in fade-in duration-500">
            <header className="mb-10">
                <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white">
                    Rastreio de Objetos<span className="text-blue-500">.</span>
                </h2>
                <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-2">
                    Acompanhe em tempo real
                </p>
            </header>

            {!approvedOrders || approvedOrders.length === 0 ? (
                <div className="bg-gray-900/50 p-10 rounded-[32px] border-2 border-dashed border-gray-700 text-center">
                    <Clock className="mx-auto text-gray-600 mb-4" size={48} />
                    <p className="text-gray-500 font-black uppercase italic">Sem envios ativos.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-4"> {/* Formato de Lista */}
                    {approvedOrders.map((order) => {
                        const progress = getStepProgress(order.deliveryStatus);
                        
                        return (
                            <div key={order.orderId} className="bg-gray-900/40 p-6 rounded-[24px] border border-white/5 hover:border-blue-500/30 transition-all">
                                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-blue-600/20 p-3 rounded-xl">
                                            <Package className="text-blue-500" size={24} />
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-gray-500 font-black uppercase">ID #{order.orderId.toString().slice(-8)}</p>
                                            <h3 className="text-lg font-black italic text-white uppercase leading-none">
                                                {order.deliveryStatus === 'entregue' ? 'Produto Entregue' : 'Pedido em Processo'}
                                            </h3>
                                        </div>
                                    </div>
                                    <div className="bg-white/5 px-4 py-2 rounded-lg border border-white/10">
                                        <p className="text-[9px] text-gray-400 font-bold uppercase">Previsão</p>
                                        <p className="text-blue-400 font-black text-sm italic">8-12 Dias</p>
                                    </div>
                                </div>

                                {/* Linha do Tempo Dinâmica */}
                                <div className="grid grid-cols-4 gap-2 relative mt-8">
                                    {[
                                        { label: 'Recebido', icon: <CheckCircle2 size={14}/> },
                                        { label: 'Preparando', icon: <Clock size={14}/> },
                                        { label: 'Caminho', icon: <Truck size={14}/> },
                                        { label: 'Entregue', icon: <MapPin size={14}/> }
                                    ].map((step, i) => (
                                        <div key={i} className="flex flex-col items-center">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-all ${
                                                i <= progress 
                                                ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' 
                                                : 'bg-gray-800 text-gray-600'
                                            }`}>
                                                {step.icon}
                                            </div>
                                            <p className={`text-[8px] font-black uppercase italic text-center ${
                                                i <= progress ? 'text-blue-500' : 'text-gray-700'
                                            }`}>
                                                {step.label}
                                            </p>
                                        </div>
                                    ))}
                                    {/* Barra de Progresso de Fundo */}
                                    <div className="absolute top-5 left-[12.5%] right-[12.5%] h-[2px] bg-gray-800 -z-10">
                                        <div 
                                            className="h-full bg-blue-600 transition-all duration-1000 shadow-[0_0_10px_rgba(37,99,235,0.5)]" 
                                            style={{ width: `${(progress / 3) * 100}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default TrackingPage;