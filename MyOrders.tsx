import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db';
import { useLiveQuery } from 'dexie-react-hooks';

const MyOrders: React.FC = () => {
    const { currentUser } = useAuth();
    const [filter, setFilter] = useState<'Todos' | 'Pendente' | 'Aprovado' | 'Expirado'>('Todos');

    const myOrders = useLiveQuery(async () => {
        if (!currentUser || !currentUser.cpf) return [];

        try {
            const userCpf = currentUser.cpf.replace(/\D/g, '');
            const allOrders = await db.orders.toArray();

            return allOrders
                .filter((order: any) => {
                    const orderCpf = (order.user?.cpf || '').replace(/\D/g, '');
                    return orderCpf === userCpf;
                })
                .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
        } catch (error) {
            console.error("Erro ao carregar pedidos do banco:", error);
            return [];
        }
    }, [currentUser]);

    const filteredOrders = useMemo(() => {
        if (!myOrders) return [];
        if (filter === 'Todos') return myOrders;
        return myOrders.filter((o: any) => o.status?.toLowerCase() === filter.toLowerCase());
    }, [myOrders, filter]);

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
    };

    return (
        // Removido o bg fixo e colocado bg-transparent para assumir o fundo da sua aplicação
        <div className="w-full min-h-screen bg-transparent p-4 md:p-10 rounded-[32px] text-gray-900 dark:text-white font-sans transition-colors duration-300">
            <header className="mb-10">
                <h2 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white">
                    Meus Pedidos
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-2">
                    Gerencie suas compras e acompanhe o status
                </p>
            </header>

            {/* ABAS DE NAVEGAÇÃO - Ajustado o fundo dos botões inativos */}
            <div className="flex gap-3 mb-12 overflow-x-auto pb-4 scrollbar-hide">
                {(['Todos', 'Pendente', 'Aprovado', 'Expirado'] as const).map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-8 py-3 rounded-2xl text-[11px] font-black uppercase transition-all border-2 flex-shrink-0 ${filter === f
                                ? 'bg-blue-600 border-blue-600 text-white shadow-xl shadow-blue-900/40 scale-105'
                                : 'bg-white/5 border-white/10 text-gray-400 hover:border-blue-500/50 hover:text-white'
                            }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {/* ESTADOS DE CARREGAMENTO */}
            {myOrders === undefined ? (
                <div className="space-y-4 animate-pulse">
                    {[1, 2].map(i => <div key={i} className="h-48 bg-gray-100 dark:bg-gray-800/50 rounded-[35px]" />)}
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="py-24 bg-gray-50 dark:bg-gray-900/30 rounded-[40px] border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-center">
                    <div className="text-5xl mb-4 opacity-20">📦</div>
                    <p className="text-gray-400 dark:text-gray-500 font-black uppercase text-xs italic tracking-[0.2em]">Nenhum pedido encontrado</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-8">
                    {filteredOrders.map((order: any) => {
                        const isAprovado = order.status === 'Aprovado';
                        const isExpirado = order.status === 'Expirado';

                        return (
                            <div
                                key={order.orderId}
                                className={`bg-white dark:bg-gray-800 rounded-[35px] border border-gray-100 dark:border-gray-700 overflow-hidden shadow-xl transition-all hover:border-blue-500/30 ${isExpirado ? 'opacity-50 grayscale' : ''
                                    }`}
                            >
                                <div className="px-8 py-4 flex justify-between items-center bg-gray-50/50 dark:bg-black/20 border-b border-gray-100 dark:border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${isAprovado ? 'bg-green-500 shadow-[0_0_10px_#22c55e]' :
                                                isExpirado ? 'bg-red-500' : 'bg-blue-500 animate-pulse shadow-[0_0_10px_#3b82f6]'
                                            }`} />
                                        <span className={`font-black text-[10px] uppercase tracking-widest italic ${isAprovado ? 'text-green-500' : isExpirado ? 'text-red-500' : 'text-blue-500 dark:text-blue-400'
                                            }`}>
                                            {order.status}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-tighter">
                                        {order.date ? new Date(order.date).toLocaleDateString('pt-BR') : 'Data não disponível'}
                                    </span>
                                </div>

                                <div className="p-8">
                                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                                        <div>
                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase mb-1 tracking-widest">Identificador</p>
                                            <p className="text-2xl font-black italic text-gray-900 dark:text-white uppercase tracking-tighter">
                                                #{order.orderId?.toString().slice(-8).toUpperCase() || '------'}
                                            </p>
                                        </div>

                                        <div className="bg-gray-50 dark:bg-gray-900 px-8 py-4 rounded-[24px] border border-gray-100 dark:border-gray-700 text-center w-full md:w-auto">
                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-black uppercase mb-1">Total do Pedido</p>
                                            <p className="text-3xl font-black italic text-blue-600 dark:text-white leading-none">
                                                {formatCurrency(order.cartTotal)}
                                            </p>
                                        </div>
                                    </div>

                                    {order.status === 'Pendente' && order.downloadUrl && (
                                        <div className="bg-blue-50 dark:bg-blue-600/5 p-6 rounded-[28px] border border-blue-100 dark:border-blue-500/20 flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
                                            <div className="text-center md:text-left">
                                                <p className="text-blue-600 dark:text-blue-400 font-black uppercase italic text-sm">Entrada Pendente: R$ 350,00</p>
                                                <p className="text-[10px] text-gray-500 font-bold uppercase mt-1">O envio é liberado após o pagamento</p>
                                            </div>
                                            <button
                                                onClick={() => window.open(order.downloadUrl, '_blank')}
                                                className="w-full md:w-auto bg-blue-600 hover:bg-blue-500 text-white font-black px-10 py-4 rounded-2xl text-[11px] uppercase italic shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2"
                                            >
                                                📄 Baixar Boleto de Entrada
                                            </button>
                                        </div>
                                    )}

                                    <div className="space-y-3">
                                        <p className="text-[10px] text-gray-400 dark:text-gray-600 font-black uppercase tracking-[0.2em] mb-4">Resumo da Compra</p>
                                        {order.items?.map((item: any, idx: number) => (
                                            <div key={idx} className="bg-gray-50 dark:bg-gray-800/30 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/50 flex justify-between items-center">
                                                <div className="flex items-center gap-4">
                                                    <div className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-white w-8 h-8 flex items-center justify-center rounded-lg font-black text-[10px]">
                                                        {item.quantity}x
                                                    </div>
                                                    <span className="font-bold text-gray-700 dark:text-gray-200 text-sm italic">{item.name}</span>
                                                </div>
                                                <span className="font-black text-gray-400 dark:text-gray-500 text-xs">{formatCurrency(item.price)}</span>
                                            </div>
                                        ))}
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

export default MyOrders;