import React, { useEffect } from 'react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { CartItem } from '../types';
import { Check, Package, ArrowRight, ShieldCheck } from 'lucide-react';

const OrderConfirmation: React.FC = () => {
    const { clearCart } = useCart();
    const location = useLocation();
    
    useEffect(() => {
        clearCart();
    }, [clearCart]);

    const orderDetails = location.state as { orderId: string; items: CartItem[]; total: number } | null;

    if (!orderDetails) {
        return <Navigate to="/" replace />;
    }

    const { orderId, items, total } = orderDetails;

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    return (
        <div className="bg-[#fbfbfd] dark:bg-gray-950 min-h-screen flex items-center justify-center py-20 px-4">
            <div className="max-w-3xl w-full">
                {/* Ícone de Sucesso Animado */}
                <div className="flex justify-center mb-8">
                    <div className="relative">
                        <div className="absolute inset-0 bg-green-500 blur-2xl opacity-20 animate-pulse"></div>
                        <div className="relative h-20 w-20 rounded-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 flex items-center justify-center shadow-xl">
                            <Check className="h-10 w-10 text-green-500" strokeWidth={3} />
                        </div>
                    </div>
                </div>

                {/* Mensagem Principal */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter uppercase italic">
                        Pedido <span className="text-blue-600 not-italic text-3xl">#{orderId}</span> Confirmado
                    </h1>
                    <p className="text-gray-400 font-bold uppercase text-[11px] tracking-[0.2em]">Sua jornada com a Iphone Store começa agora.</p>
                </div>

                {/* Card de Detalhes Estilo Recibo de Luxo */}
                <div className="bg-white dark:bg-gray-900 rounded-[40px] border border-gray-50 dark:border-gray-800 shadow-2xl shadow-gray-200/50 dark:shadow-none overflow-hidden">
                    <div className="p-8 md:p-12">
                        <div className="flex items-center gap-3 mb-8 pb-8 border-b border-gray-50 dark:border-gray-800">
                            <Package className="text-blue-600" size={20} />
                            <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-gray-400">Resumo da Aquisição</h2>
                        </div>

                        <div className="space-y-6">
                            {items.map(item => (
                                <div key={item.cartId} className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <p className="text-sm font-black uppercase tracking-tight text-gray-800 dark:text-gray-200">
                                            {item.name}
                                        </p>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                            {item.selectedColor.name} <span className="mx-2 text-gray-200 dark:text-gray-700">|</span> Qtd: {item.quantity}
                                        </p>
                                    </div>
                                    <p className="text-sm font-black text-gray-900 dark:text-white italic">
                                        {formatCurrency((item.promoPrice || item.price) * item.quantity)}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-10 pt-8 border-t-2 border-dashed border-gray-100 dark:border-gray-800">
                            <div className="flex justify-between items-center">
                                <span className="text-[11px] font-black uppercase tracking-[0.3em] text-gray-400">Investimento Total</span>
                                <span className="text-3xl font-black text-blue-600 italic tracking-tighter">
                                    {formatCurrency(total)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Footer do Card com Garantia */}
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-6 flex items-center justify-center gap-4 border-t border-gray-100 dark:border-gray-800">
                        <ShieldCheck className="text-green-500" size={18} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Garantia Iphone Store Protegida</span>
                    </div>
                </div>

                {/* Botões de Ação */}
                <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-6">
                    <Link
                        to="/catalogo"
                        className="group flex items-center gap-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-black text-[11px] uppercase tracking-[0.2em] py-5 px-10 rounded-2xl transition-all hover:scale-105 active:scale-95"
                    >
                        Continuar Comprando <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest max-w-[200px] text-center md:text-left leading-relaxed">
                        Um e-mail com o código de rastreio será enviado em breve.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmation;