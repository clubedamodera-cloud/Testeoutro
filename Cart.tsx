import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';

const Cart: React.FC = () => {
    const { cartItems, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
    const { checkLimit, limiteAprovado, clienteNome } = useStore();
    const navigate = useNavigate();

    const userName = clienteNome || 'Cliente';
    const userLimit = limiteAprovado || 0;
    const hasCredit = userLimit > 0;
    const isOverLimit = hasCredit && cartTotal > userLimit;

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    const handleFinalizePurchase = async () => {
        if (!hasCredit) {
            navigate('/checkout');
            return;
        }
        const canProceed = await checkLimit(cartTotal, 0);
        if (canProceed) navigate('/checkout');
    };

    const handleUpdateQuantity = async (cartId: string, currentQty: number, newQty: number, itemPrice: number) => {
        if (isNaN(newQty) || newQty < 1) return;
        if (newQty < currentQty) {
            updateQuantity(cartId, newQty);
            return;
        }
        const addedValue = itemPrice * (newQty - currentQty);
        const canIncrease = await checkLimit(cartTotal, addedValue);
        if (canIncrease) updateQuantity(cartId, newQty);
    };

    return (
        <div className="bg-[#FBFBFD] dark:bg-zinc-950 min-h-screen py-12 md:py-20">
            <div className="container mx-auto px-4 max-w-6xl">
                
                {/* Header do Carrinho */}
                <div className="mb-12">
                    <h1 className="text-5xl font-black text-zinc-900 dark:text-white tracking-tighter mb-2">
                        Carrinho
                    </h1>
                    <p className="text-zinc-500 dark:text-zinc-400 font-medium italic">
                        Revise seus itens e finalize sua experiência Iphone Store.
                    </p>
                </div>

                {/* BANNER DE LIMITE ESTILIZADO */}
                {hasCredit && (
                    <div className={`mb-10 p-6 rounded-[2rem] border-2 transition-all flex flex-col md:flex-row justify-between items-center gap-6 ${
                        isOverLimit 
                        ? 'bg-red-50/50 border-red-200 dark:bg-red-900/10 dark:border-red-900/30' 
                        : 'bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 shadow-sm'
                    }`}>
                        <div className="flex items-center gap-5">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${isOverLimit ? 'bg-red-500 text-white' : 'bg-blue-600 text-white'}`}>
                                <i className={`fa-solid ${isOverLimit ? 'fa-triangle-exclamation' : 'fa-wallet'}`}></i>
                            </div>
                            <div>
                                <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${isOverLimit ? 'text-red-600' : 'text-blue-600'}`}>
                                    {isOverLimit ? 'Ajuste Necessário' : `Crédito Iphone Store para ${userName}`}
                                </p>
                                <p className="text-3xl font-black text-zinc-900 dark:text-white tracking-tighter">
                                    {formatCurrency(userLimit)}
                                </p>
                            </div>
                        </div>
                        <div className="bg-zinc-100 dark:bg-zinc-800 h-px md:h-12 w-full md:w-px opacity-50" />
                        <div className="text-center md:text-right">
                            <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">Total Atual</p>
                            <p className={`text-2xl font-black ${isOverLimit ? 'text-red-500' : 'text-zinc-900 dark:text-white'}`}>
                                {formatCurrency(cartTotal)}
                            </p>
                        </div>
                    </div>
                )}

                {cartItems.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-[3rem] border border-zinc-100 dark:border-zinc-800 shadow-sm">
                        <i className="fa-solid fa-bag-shopping text-6xl text-zinc-200 dark:text-zinc-800 mb-6"></i>
                        <p className="text-zinc-500 dark:text-zinc-400 text-xl mb-8">Sua sacola está vazia.</p>
                        <Link to="/catalogo" className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-black py-4 px-10 rounded-full hover:scale-105 transition-all inline-block">
                            EXPLORAR CATÁLOGO
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                        
                        {/* Lista de Itens (Col 8) */}
                        <div className="lg:col-span-8 space-y-4">
                            {cartItems.map(item => (
                                <div key={item.cartId} className="group bg-white dark:bg-zinc-900 p-6 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row items-center gap-6 transition-all hover:shadow-md">
                                    <div className="w-32 h-32 bg-zinc-50 dark:bg-zinc-800 rounded-3xl p-3 flex-shrink-0">
                                        <img src={item.selectedColor.image} alt={item.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                                    </div>

                                    <div className="flex-grow text-center sm:text-left">
                                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1">
                                            {item.condition || 'Iphone Store Choice'}
                                        </p>
                                        <h3 className="text-xl font-bold text-zinc-900 dark:text-white leading-tight mb-1">
                                            {item.name}
                                        </h3>
                                        <p className="text-sm text-zinc-400 mb-2">Cor: <span className="text-zinc-600 dark:text-zinc-300 font-medium">{item.selectedColor.name}</span></p>
                                        <p className="text-xl font-black text-zinc-900 dark:text-white italic">
                                            {formatCurrency(item.promoPrice || item.price)}
                                        </p>
                                    </div>

                                    <div className="flex flex-col items-center gap-3">
                                        <div className="flex items-center bg-zinc-100 dark:bg-zinc-800 rounded-full px-2 py-1">
                                            <button 
                                                onClick={() => handleUpdateQuantity(item.cartId, item.quantity, item.quantity - 1, (item.promoPrice || item.price))}
                                                className="w-8 h-8 flex items-center justify-center font-bold text-zinc-500 hover:text-blue-600 transition-colors"
                                            >－</button>
                                            <span className="w-8 text-center font-black text-zinc-900 dark:text-white">{item.quantity}</span>
                                            <button 
                                                onClick={() => handleUpdateQuantity(item.cartId, item.quantity, item.quantity + 1, (item.promoPrice || item.price))}
                                                className="w-8 h-8 flex items-center justify-center font-bold text-zinc-500 hover:text-blue-600 transition-colors"
                                            >＋</button>
                                        </div>
                                        <button 
                                            onClick={() => removeFromCart(item.cartId)}
                                            className="text-zinc-300 hover:text-red-500 transition-colors text-sm font-bold uppercase tracking-tighter"
                                        >
                                            Remover
                                        </button>
                                    </div>
                                </div>
                            ))}
                            
                            <button 
                                onClick={() => window.confirm('Deseja realmente esvaziar sua sacola?') && clearCart()}
                                className="w-full py-4 text-zinc-400 hover:text-red-500 transition-colors text-[10px] font-black uppercase tracking-[0.3em]"
                            >
                                <i className="fa-regular fa-trash-can mr-2"></i> Esvaziar Sacola Iphone Store
                            </button>
                        </div>

                        {/* Resumo Financeiro (Col 4) */}
                        <div className="lg:col-span-4 sticky top-24">
                            <div className="bg-white dark:bg-zinc-900 p-8 rounded-[2.5rem] border border-zinc-100 dark:border-zinc-800 shadow-xl">
                                <h2 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tighter mb-8">Resumo.</h2>
                                
                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between text-zinc-500 dark:text-zinc-400 font-medium text-sm">
                                        <span>Subtotal</span>
                                        <span>{formatCurrency(cartTotal)}</span>
                                    </div>
                                    <div className="flex justify-between text-zinc-500 dark:text-zinc-400 font-medium text-sm">
                                        <span>Envio Segurado</span>
                                        <span className="text-blue-600 font-black uppercase tracking-widest text-[10px] bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded">Grátis</span>
                                    </div>
                                    <div className="pt-6 border-t dark:border-zinc-800 flex justify-between items-end">
                                        <span className="text-zinc-900 dark:text-white font-black text-lg">Total</span>
                                        <div className="text-right">
                                            <p className={`text-3xl font-black tracking-tighter ${isOverLimit ? 'text-red-500' : 'text-zinc-900 dark:text-white'}`}>
                                                {formatCurrency(cartTotal)}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {isOverLimit && (
                                    <div className="mb-6 bg-red-50 dark:bg-red-900/10 p-4 rounded-2xl border border-red-100 dark:border-red-900/20">
                                        <p className="text-red-600 dark:text-red-400 text-[10px] font-black uppercase leading-tight">
                                            <i className="fa-solid fa-circle-exclamation mr-1"></i> 
                                            O valor excede seu limite de {formatCurrency(userLimit)}.
                                        </p>
                                    </div>
                                )}

                                <button
                                    onClick={handleFinalizePurchase}
                                    disabled={isOverLimit}
                                    className={`w-full py-5 rounded-full font-black text-lg transition-all shadow-lg ${
                                        isOverLimit 
                                        ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed shadow-none' 
                                        : 'bg-blue-600 text-white hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] shadow-blue-500/20'
                                    }`}
                                >
                                    {isOverLimit ? 'LIMITE EXCEDIDO' : 'FINALIZAR COMPRA'}
                                </button>
                                
                                <p className="mt-6 text-center text-[9px] text-zinc-400 uppercase font-bold tracking-[0.2em] leading-relaxed">
                                    Pagamento processado em ambiente <br/> criptografado de alta segurança.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;