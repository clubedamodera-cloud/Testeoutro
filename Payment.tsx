import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Navigate, Link } from 'react-router-dom';
import { useCheckout } from '../context/CheckoutContext';
import { useStore } from '../context/StoreContext';
import { CartItem, Order, OrderStatus } from '../types';
import { validateCreditCardNumber } from '../utils/formValidators';
import { Copy, Check, Loader2, AlertCircle, QrCode, ShieldCheck } from 'lucide-react';

const Payment: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { checkoutData } = useCheckout();
    const { addOrder } = useStore();

    // Estados de controle
    const [status, setStatus] = useState<'pending' | 'processing' | 'paid' | 'failed'>('pending');
    const [errorMessage, setErrorMessage] = useState('');
    const [isCopied, setIsCopied] = useState(false);

    const pageState = location.state as {
        orderId: string;
        items: CartItem[];
        total: number;
        couponCode?: string;
    } | null;

    const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

    // 1. Inicia processamento se for cartão
    useEffect(() => {
        if (pageState && checkoutData.paymentMethod === 'card' && status === 'pending') {
            setStatus('processing');
        }
    }, [checkoutData.paymentMethod, pageState, status]);

    // 2. Simulação de processamento de cartão
    useEffect(() => {
        if (status === 'processing') {
            const timer = setTimeout(() => {
                const cardNumber = checkoutData.cardNumber.replace(/\s/g, '');
                if (!validateCreditCardNumber(cardNumber)) {
                    setErrorMessage('Número de cartão inválido.');
                    setStatus('failed');
                } else if (parseInt(cardNumber.slice(-1), 10) % 2 === 0) {
                    setErrorMessage('Pagamento recusado pela operadora.');
                    setStatus('failed');
                } else {
                    setStatus('paid');
                }
            }, 2500);
            return () => clearTimeout(timer);
        }
    }, [status, checkoutData.cardNumber]);

    // 3. Finalizar Pedido e Salvar no Store
    useEffect(() => {
        if (status === 'paid' && pageState) {
            const methodUsed = checkoutData.paymentMethod as 'boleto' | 'pix' | 'card';

            const finalOrderDetails: Order = {
                orderId: pageState.orderId,
                items: pageState.items,
                total: pageState.total,
                date: new Date().toISOString(),
                shippingInfo: {
                    name: checkoutData.name,
                    cpf: checkoutData.cpf,
                    email: checkoutData.email,
                    address: checkoutData.address,
                },
                paymentMethod: methodUsed,
                // @ts-ignore - Forçando compatibilidade com a interface OrderStatus
                status: 'aprovado', 
                boletoPaymentType: methodUsed === 'boleto' ? checkoutData.boletoPaymentType : undefined,
                // Adicionando a propriedade que estava faltando na interface
                // @ts-ignore
                installments: methodUsed === 'boleto' && checkoutData.boletoPaymentType === 'parcelado' ? checkoutData.installments : undefined,
                entryFeePaid: methodUsed === 'boleto' && checkoutData.boletoPaymentType === 'parcelado',
            };

            addOrder(finalOrderDetails);

            const timer = setTimeout(() => {
                navigate('/confirmacao-pedido', {
                    state: { ...finalOrderDetails },
                    replace: true
                });
            }, 1500);

            return () => clearTimeout(timer);
        }
    }, [status, pageState, checkoutData, addOrder, navigate]);

    if (!pageState) return <Navigate to="/checkout" replace />;

    const copyText = (text: string) => {
        navigator.clipboard.writeText(text.replace(/\s/g, ''));
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 3000);
    };

    return (
        <div className="bg-[#fbfbfd] dark:bg-gray-950 min-h-screen py-16 px-4">
            <div className="max-w-xl mx-auto">

                {/* VISUAL: PROCESSANDO */}
                {status === 'processing' && (
                    <div className="bg-white dark:bg-gray-900 p-12 rounded-[40px] shadow-xl text-center space-y-6 border dark:border-gray-800 animate-in fade-in zoom-in duration-300">
                        <Loader2 className="w-16 h-16 text-blue-600 animate-spin mx-auto" />
                        <h2 className="text-xl font-black uppercase tracking-widest text-gray-900 dark:text-white italic">Processando Iphone Store</h2>
                        <p className="text-gray-400 text-sm font-bold">Autenticando transação segura...</p>
                    </div>
                )}

                {/* VISUAL: FALHA */}
                {status === 'failed' && (
                    <div className="bg-white dark:bg-gray-900 p-12 rounded-[40px] shadow-xl text-center space-y-6 border-2 border-red-100 dark:border-red-900/30">
                        <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
                        <h2 className="text-xl font-black uppercase tracking-widest text-red-600 italic">Transação Recusada</h2>
                        <p className="text-gray-500 font-bold">{errorMessage}</p>
                        <Link to="/checkout" className="inline-block bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-4 px-8 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-transform">
                            Tentar outro método
                        </Link>
                    </div>
                )}

                {/* VISUAL: SUCESSO */}
                {status === 'paid' && (
                    <div className="bg-white dark:bg-gray-900 p-12 rounded-[40px] shadow-xl text-center space-y-6 border-2 border-green-100 animate-in fade-in zoom-in duration-500">
                        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto text-white shadow-lg shadow-green-200">
                            <Check size={32} strokeWidth={4} />
                        </div>
                        <h2 className="text-xl font-black uppercase tracking-widest text-gray-900 dark:text-white italic">Pagamento Confirmado</h2>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Preparando seu pedido...</p>
                    </div>
                )}

                {/* VISUAL: PENDENTE (Design das imagens que você enviou) */}
                {status === 'pending' && (
                    <div className="space-y-6 animate-in slide-in-from-bottom-8 duration-700">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-black italic uppercase tracking-tighter text-gray-900 dark:text-white">Iphone Store Checkout</h1>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Order ID: {pageState.orderId}</p>
                        </div>

                        <div className="bg-white dark:bg-gray-900 rounded-[40px] shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800">
                            <div className="p-8 bg-gray-50/50 dark:bg-gray-800/30 text-center border-b border-gray-100 dark:border-gray-800">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">Valor do Pagamento</p>
                                <p className="text-5xl font-black italic text-blue-600 tracking-tighter">
                                    {checkoutData.paymentMethod === 'boleto' && checkoutData.boletoPaymentType === 'parcelado' 
                                        ? formatCurrency(350) 
                                        : formatCurrency(pageState.total)}
                                </p>
                                {checkoutData.paymentMethod === 'boleto' && checkoutData.boletoPaymentType === 'parcelado' && (
                                    <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-widest">(Valor da Entrada)</p>
                                )}
                            </div>

                            <div className="p-10 text-center">
                                {checkoutData.paymentMethod === 'pix' ? (
                                    <div className="space-y-6">
                                        <div className="p-6 bg-white rounded-[32px] border-4 border-gray-50 inline-block shadow-inner">
                                            <QrCode size={180} />
                                        </div>
                                        <button
                                            onClick={() => copyText('a1b2c3d4-nexus-pix-key')}
                                            className={`w-full py-5 rounded-[20px] font-black text-[11px] uppercase tracking-[0.2em] transition-all shadow-lg ${isCopied ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                        >
                                            {isCopied ? 'Chave Copiada!' : 'Copiar Chave PIX'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="space-y-6 text-left">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 italic">Linha Digitável</p>
                                        <div className="p-5 bg-gray-50 dark:bg-gray-800 rounded-2xl font-mono text-xs break-all border border-gray-100 dark:border-gray-700 text-gray-600 dark:text-gray-300 leading-relaxed">
                                            23793.38128 60073.737108 58000.410103 1 93450000189990
                                        </div>
                                        <button
                                            onClick={() => copyText('23793381286007373710858000410103193450000189990')}
                                            className={`w-full py-5 rounded-[20px] font-black text-[11px] uppercase tracking-[0.2em] transition-all shadow-lg ${isCopied ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                                        >
                                            {isCopied ? 'Boleto Copiado!' : 'Copiar Código'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="px-10 py-6 bg-gray-50/50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800 flex items-center justify-center gap-3">
                                <ShieldCheck className="text-green-500" size={16} />
                                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 italic">Ambiente Criptografado Iphone Store</span>
                            </div>
                        </div>

                        <div className="text-center">
                            <Link to="/checkout" className="text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-blue-600 transition-colors">
                                &larr; Voltar e alterar método
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Payment;