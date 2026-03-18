import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { db } from '../db';
import { Pencil, Package, MapPin, User, CreditCard, ChevronLeft, CheckCircle2, Truck } from 'lucide-react';

export default function Checkout() {
    const navigate = useNavigate();
    const { cartItems, clearCart } = useCart();
    const { checkLimit } = useStore();

    const [loading, setLoading] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isApproved, setIsApproved] = useState(false);
    const [orderResult, setOrderResult] = useState<any>(null);
    const [paymentType, setPaymentType] = useState<'avista' | 'parcelado'>('parcelado');
    const [installments, setInstallments] = useState(12);

    const [errorModal, setErrorModal] = useState<{ show: boolean, msg: string }>({ show: false, msg: '' });

    const [formData, setFormData] = useState({
        name: '', cpf: '', email: '', phone: '',
        cep: '', logradouro: '', numero: '', complemento: '',
        bairro: '', cidade: '', estado: ''
    });

    const cartTotal = cartItems.reduce((acc, item) => acc + ((item.promoPrice || item.price) * item.quantity), 0);
    const valorEntrada = 350;
    const valorMensalidade = (cartTotal - valorEntrada) / installments;

    useEffect(() => {
        const savedName = localStorage.getItem('cliente_nome');
        const savedCpf = localStorage.getItem('cliente_cpf');
        if (savedName || savedCpf) {
            setFormData(prev => ({
                ...prev,
                name: savedName ? savedName.toUpperCase() : '',
                cpf: savedCpf || ''
            }));
        }
    }, []);

    // --- MÁSCARAS E VALIDAÇÕES ---
    const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 11) val = val.slice(0, 11);
        val = val.replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d)/, '$1.$2')
            .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        setFormData({ ...formData, cpf: val });
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 11) val = val.slice(0, 11);
        val = val.replace(/^(\d{2})(\d)/g, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
        setFormData({ ...formData, phone: val });
    };

    const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let val = e.target.value.replace(/\D/g, '');
        if (val.length > 8) val = val.slice(0, 8);
        val = val.replace(/(\d{5})(\d)/, '$1-$2');
        setFormData({ ...formData, cep: val });
    };

    const handleCepBlur = async () => {
        const cleanedCep = formData.cep.replace(/\D/g, '');
        if (cleanedCep.length !== 8) return;

        try {
            const res = await fetch(`https://viacep.com.br/ws/${cleanedCep}/json/`);
            const data = await res.json();
            if (!data.erro) {
                setFormData(p => ({
                    ...p,
                    logradouro: data.logradouro || '',
                    bairro: data.bairro || '',
                    cidade: data.localidade || '',
                    estado: data.uf || ''
                }));
            }
        } catch (e) {
            console.error("Erro ao buscar CEP");
        }
    };

    const validarCPF = (cpf: string) => {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return false;
        let add = 0;
        for (let i = 0; i < 9; i++) add += parseInt(cpf.charAt(i)) * (10 - i);
        let rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(9))) return false;
        add = 0;
        for (let i = 0; i < 10; i++) add += parseInt(cpf.charAt(i)) * (11 - i);
        rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(10))) return false;
        return true;
    };

    const handleCheckCredit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.name.trim().split(' ').length < 2) {
            return setErrorModal({ show: true, msg: "Insira seu nome completo para análise de crédito." });
        }
        if (!validarCPF(formData.cpf)) {
            return setErrorModal({ show: true, msg: "CPF Inválido! Não localizamos registros para este documento." });
        }

        setIsAnalyzing(true);
        try {
            const canProceed = await checkLimit(cartTotal, 0);
            if (!canProceed) {
                setIsAnalyzing(false);
                return;
            }
            setTimeout(() => {
                setIsAnalyzing(false);
                setIsApproved(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 2500);
        } catch (error) {
            setIsAnalyzing(false);
            setErrorModal({ show: true, msg: "Erro na consulta. Tente novamente." });
        }
    };

    const handleFinish = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await fetch('/api/criar-boleto', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ cartTotal, user: formData, paymentType, installments })
            });
            const data = await response.json();
            if (response.ok && data.downloadUrl) {
                const newOrder = { ...data, id: Date.now().toString(), date: new Date().toISOString(), user: formData, items: cartItems, status: 'Pendente' };
                await db.orders.add(newOrder);
                window.open(data.downloadUrl, '_blank');
                setOrderResult(newOrder);
                clearCart();
            } else {
                alert(`Erro: ${data.error || "Erro ao processar."}`);
            }
        } catch (err) {
            alert("Erro de conexão.");
        } finally {
            setLoading(false);
        }
    };

    const CartItemsPreview = ({ cartItems }) => (
        <div className="space-y-6">
            {/* Header do Carrinho */}
            <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-black uppercase tracking-[0.15em] text-gray-400">
                    Seu Carrinho
                </h3>
                <Link
                    to="/carrinho"
                    className="group flex items-center gap-1.5 text-[10px] font-bold text-blue-600 hover:text-blue-700 transition-colors"
                >
                    <Pencil size={12} className="transition-transform group-hover:rotate-12" />
                    <span className="border-b border-blue-600/20 group-hover:border-blue-700">EDITAR</span>
                </Link>
            </div>

            {/* Lista de Itens com Scroll Customizado */}
            <div className="space-y-5 max-h-[280px] overflow-y-auto pr-2 custom-scrollbar">
                {cartItems.map((item) => (
                    <div key={item.cartId} className="flex gap-4 items-center group">
                        {/* Container da Imagem/Ícone */}
                        <div className="relative min-w-[64px] h-16 bg-gray-50 rounded-[20px] flex items-center justify-center border border-gray-100 group-hover:border-blue-100 transition-all">
                            {item.image ? (
                                <img src={item.image} alt={item.name} className="w-10 h-10 object-contain" />
                            ) : (
                                <Package size={24} className="text-gray-300 group-hover:text-blue-500 transition-colors" />
                            )}

                            {/* Badge de Quantidade Estilo Apple */}
                            <span className="absolute -top-1.5 -right-1.5 bg-gray-900 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
                                {item.quantity}
                            </span>
                        </div>

                        {/* Detalhes do Produto */}
                        <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-[11px] uppercase leading-[1.3] text-gray-800 line-clamp-2 tracking-tight">
                                {item.name}
                            </h4>
                            <p className="text-[9px] font-black text-gray-400 mt-1 uppercase tracking-tighter">
                                Ref: {item.id?.toString().slice(-6).toUpperCase() || "Iphone Store-01"}
                            </p>
                        </div>

                        {/* Preço Unitário/Total do Item */}
                        <div className="text-right">
                            <p className="font-black text-[13px] text-gray-900 tracking-tighter">
                                {((item.promoPrice || item.price) * item.quantity).toLocaleString('pt-BR', {
                                    style: 'currency',
                                    currency: 'BRL'
                                })}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    if (orderResult) {
        return (
            <div className="max-w-2xl mx-auto my-12 p-10 bg-white rounded-[32px] shadow-2xl text-center border-t-8 border-orange-400">
                <div className="bg-orange-50 text-orange-500 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl animate-pulse">⏳</div>
                <h2 className="text-3xl font-black mb-2 uppercase text-gray-800">Pedido Realizado!</h2>
                <p className="text-gray-500 font-medium mb-8">Aguardando confirmação do pagamento do boleto.</p>
                <button onClick={() => window.open(orderResult.downloadUrl, '_blank')} className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black uppercase shadow-lg hover:bg-blue-700 transition-all mb-4">📥 Baixar Boleto Agora</button>
                <button onClick={() => navigate('/minha-conta')} className="w-full bg-gray-100 text-gray-600 font-black py-4 rounded-2xl uppercase hover:bg-gray-200 transition-all">Ver meus pedidos</button>
            </div>
        );
    }

    return (
        <div className="bg-[#f8fafc] min-h-screen py-10 px-4 font-sans text-gray-900">
            {/* Modal de Erro */}
            {errorModal.show && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
                    <div className="bg-white rounded-[32px] p-8 max-w-sm w-full text-center shadow-2xl animate-in fade-in zoom-in duration-300">
                        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">✕</div>
                        <h3 className="text-xl font-black uppercase text-gray-800 tracking-tighter">Atenção</h3>
                        <p className="text-gray-500 font-medium mt-2 leading-relaxed">{errorModal.msg}</p>
                        <button onClick={() => setErrorModal({ show: false, msg: '' })} className="w-full mt-8 bg-gray-900 text-white font-black py-4 rounded-2xl uppercase">Entendido</button>
                    </div>
                </div>
            )}

            <div className="max-w-6xl mx-auto">
                {!isApproved ? (
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
                        <div className="lg:col-span-3 bg-white p-8 md:p-12 rounded-[32px] shadow-xl border border-gray-100">
                            <div className="mb-10">
                                <span className="bg-blue-100 text-blue-600 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">Passo 01</span>
                                <h2 className="text-4xl font-black uppercase tracking-tighter mt-2 text-gray-800 leading-none">Análise de <br /><span className="text-blue-600">Crédito</span></h2>
                                <p className="text-gray-400 font-medium mt-4 text-sm max-w-sm">Informe seus dados básicos para consultarmos seu limite de parcelamento via boleto bancário.</p>
                            </div>

                            <form onSubmit={handleCheckCredit} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Nome Completo (Conforme RG)</label>
                                    <input required className="w-full p-5 border-2 border-gray-100 rounded-2xl bg-gray-50 font-bold uppercase text-gray-800 focus:border-blue-500 focus:bg-white transition-all outline-none"
                                        value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value.toUpperCase() })} placeholder="DIGITE SEU NOME" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-gray-400 uppercase ml-1">CPF do Titular</label>
                                    <input required className="w-full p-5 border-2 border-gray-100 rounded-2xl bg-gray-50 font-bold text-gray-800 focus:border-blue-500 focus:bg-white transition-all outline-none"
                                        value={formData.cpf} onChange={handleCpfChange} maxLength={14} placeholder="000.000.000-00" />
                                </div>
                                <button type="submit" disabled={isAnalyzing} className="w-full bg-blue-600 text-white font-black py-6 rounded-2xl text-lg shadow-lg uppercase hover:bg-blue-700 transition-all disabled:opacity-50">
                                    {isAnalyzing ? "CONSULTANDO..." : "SOLICITAR APROVAÇÃO"}
                                </button>
                                <p className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-tight">🔒 Seus dados estão protegidos pela LGPD</p>
                            </form>
                        </div>
                        <aside className="lg:col-span-2 space-y-4">
                            <div className="bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm">
                                <CartItemsPreview cartItems={cartItems} />
                                <div className="pt-6 mt-6 border-t flex justify-between items-center text-gray-800">
                                    <span className="font-bold text-sm uppercase">Total:</span>
                                    <span className="font-black text-2xl tracking-tighter">{cartTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                </div>
                            </div>
                        </aside>
                    </div>
                ) : (
                    <form onSubmit={handleFinish} className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-green-500 p-8 rounded-[32px] text-white flex items-center justify-between shadow-lg shadow-green-200">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <CheckCircle2 size={20} />
                                        <p className="font-black uppercase text-xl tracking-tighter">Crédito Aprovado!</p>
                                    </div>
                                    <p className="text-xs font-bold opacity-90 uppercase">O CPF {formData.cpf} possui limite disponível para esta compra.</p>
                                </div>
                                <button type="button" onClick={() => setIsApproved(false)} className="bg-white/20 text-[10px] font-black uppercase py-3 px-5 rounded-xl hover:bg-white/30 transition-all flex items-center gap-2">
                                    <ChevronLeft size={14} /> Trocar
                                </button>
                            </div>

                            <section className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
                                <h2 className="text-xl font-black mb-8 uppercase flex items-center gap-3 text-gray-800">
                                    <span className="w-8 h-8 bg-gray-900 text-white rounded-lg flex items-center justify-center text-sm shadow-md">1</span>
                                    Dados para Contato
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1 flex items-center gap-1"><User size={12} /> Nome Completo</label>
                                        <input readOnly className="w-full p-4 border-2 border-gray-50 rounded-2xl bg-gray-50 font-bold text-gray-400 cursor-not-allowed uppercase" value={formData.name} />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1 flex items-center gap-1"><CreditCard size={12} /> CPF</label>
                                        <input readOnly className="w-full p-4 border-2 border-gray-50 rounded-2xl bg-gray-50 font-bold text-gray-400 cursor-not-allowed" value={formData.cpf} />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1">E-mail para Boleto</label>
                                        <input required type="email" placeholder="seu@email.com" className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white font-bold text-gray-800 focus:border-blue-500 outline-none" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1">WhatsApp</label>
                                        <input required className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white font-bold text-gray-800 focus:border-blue-500 outline-none"
                                            value={formData.phone} onChange={handlePhoneChange} placeholder="(00) 00000-0000" maxLength={15} />
                                    </div>
                                </div>
                            </section>

                            <section className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100">
                                <h2 className="text-xl font-black mb-8 uppercase flex items-center gap-3 text-gray-800">
                                    <span className="w-8 h-8 bg-gray-900 text-white rounded-lg flex items-center justify-center text-sm shadow-md">2</span>
                                    Endereço de Entrega
                                </h2>
                                <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1 flex items-center gap-1"><Truck size={12} /> CEP</label>
                                        <input required className="w-full p-4 border-2 border-blue-100 rounded-2xl bg-blue-50 font-black text-blue-700 focus:border-blue-500 outline-none transition-all"
                                            value={formData.cep} onBlur={handleCepBlur} onChange={handleCepChange} maxLength={9} placeholder="00000-000" />
                                    </div>
                                    <div className="md:col-span-4">
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Rua / Avenida</label>
                                        <input required className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white font-bold text-gray-800 focus:border-blue-500 outline-none" value={formData.logradouro} onChange={e => setFormData({ ...formData, logradouro: e.target.value })} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Número</label>
                                        <input required className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white font-bold text-gray-800 focus:border-blue-500 outline-none" value={formData.numero} onChange={e => setFormData({ ...formData, numero: e.target.value })} />
                                    </div>
                                    <div className="md:col-span-4">
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Bairro</label>
                                        <input required className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white font-bold text-gray-800 focus:border-blue-500 outline-none" value={formData.bairro} onChange={e => setFormData({ ...formData, bairro: e.target.value })} />
                                    </div>
                                    <div className="md:col-span-4">
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1">Cidade</label>
                                        <input required className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white font-bold text-gray-800 outline-none" value={formData.cidade} readOnly />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] font-black text-gray-500 uppercase ml-1">UF</label>
                                        <input required maxLength={2} className="w-full p-4 border-2 border-gray-100 rounded-2xl bg-white font-bold text-gray-800 uppercase outline-none" value={formData.estado} readOnly />
                                    </div>
                                </div>
                            </section>
                        </div>

                        <aside className="lg:col-span-1">
                            <div className="bg-white p-8 rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-gray-50 sticky top-5 space-y-8">

                                {/* 1. SEU COMPRE DE ITENS (Refinado e Minimalista) */}
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between border-b border-gray-50 pb-4">
                                        <h3 className="text-[11px] font-black uppercase tracking-[0.15em] text-gray-400">Seu Carrinho</h3>
                                        <Link to="/carrinho" className="group flex items-center gap-1.5 text-[10px] font-bold text-blue-600 uppercase transition-all">
                                            <Pencil size={12} className="transition-transform group-hover:rotate-12" />
                                            <span className="border-b border-transparent group-hover:border-blue-600">Editar</span>
                                        </Link>
                                    </div>

                                    <div className="space-y-5 max-h-[250px] overflow-y-auto pr-2 custom-scrollbar">
                                        {cartItems.map((item) => (
                                            <div key={item.cartId} className="flex gap-4 items-center group">
                                                <div className="relative min-w-[56px] h-14 bg-gray-50 rounded-[20px] flex items-center justify-center border border-gray-100">
                                                    <Package size={20} className="text-gray-300" />
                                                    <span className="absolute -top-1.5 -right-1.5 bg-gray-900 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                                                        {item.quantity}
                                                    </span>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="font-bold text-[10px] uppercase text-gray-800 leading-tight truncate">{item.name}</h4>
                                                    <p className="text-[9px] font-black text-gray-400 mt-0.5 uppercase tracking-tighter">Ref: B-NOVO</p>
                                                </div>
                                                <p className="font-black text-[13px] text-gray-900 tracking-tighter">
                                                    {((item.promoPrice || item.price) * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* 2. FORMA DE PAGAMENTO (Agora com À Vista) */}
                                <div className="space-y-3">
                                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Forma de Pagamento</p>

                                    {/* Opção: Boleto Parcelado */}
                                    <button
                                        type="button"
                                        onClick={() => setPaymentType('parcelado')}
                                        className={`w-full p-4 rounded-2xl border-2 transition-all flex justify-between items-center ${paymentType === 'parcelado' ? 'border-blue-600 bg-blue-50/30' : 'border-gray-100'}`}
                                    >
                                        <div className="text-left">
                                            <p className="font-black text-[11px] uppercase text-gray-800">Boleto Parcelado</p>
                                            <p className="text-blue-600 font-bold text-[9px] uppercase tracking-tighter">Entrada de R$ 350,00</p>
                                        </div>
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentType === 'parcelado' ? 'border-blue-600' : 'border-gray-200'}`}>
                                            {paymentType === 'parcelado' && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                                        </div>
                                    </button>

                                    {/* Opção: Boleto à Vista */}
                                    <button
                                        type="button"
                                        onClick={() => setPaymentType('avista')}
                                        className={`w-full p-4 rounded-2xl border-2 transition-all flex justify-between items-center ${paymentType === 'avista' ? 'border-blue-600 bg-blue-50/30' : 'border-gray-100'}`}
                                    >
                                        <div className="text-left">
                                            <p className="font-black text-[11px] uppercase text-gray-800">Boleto à Vista</p>
                                            <p className="text-emerald-500 font-bold text-[9px] uppercase tracking-tighter">Desconto de 5% Aplicado</p>
                                        </div>
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentType === 'avista' ? 'border-blue-600' : 'border-gray-200'}`}>
                                            {paymentType === 'avista' && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full" />}
                                        </div>
                                    </button>
                                </div>

                                {/* 3. RESUMO DE VALORES (MUITO MAIS CLEAN) */}
                                <div className="pt-6 border-t border-gray-100 space-y-4">
                                    <div className="flex justify-between items-center text-[11px] font-bold text-gray-400 uppercase">
                                        <span>Subtotal</span>
                                        <span>{cartTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                    </div>

                                    <div className="bg-gray-50/50 rounded-3xl p-6 space-y-3 border border-gray-100">
                                        {paymentType === 'parcelado' ? (
                                            <>
                                                <div className="flex justify-between items-baseline">
                                                    <span className="text-[10px] font-black uppercase text-gray-400 italic">Hoje</span>
                                                    <span className="text-2xl font-black text-blue-600 italic tracking-tighter">R$ 350,00</span>
                                                </div>
                                                <div className="pt-2 border-t border-gray-200/50 flex justify-between items-baseline">
                                                    <span className="text-[10px] font-black uppercase text-gray-400 italic">Restante</span>
                                                    <span className="text-lg font-black text-gray-800 italic tracking-tighter">12x de R$ 412,42</span>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex justify-between items-center py-2">
                                                <span className="text-[10px] font-black uppercase text-gray-400 italic">Total à Vista</span>
                                                <span className="text-3xl font-black text-emerald-500 italic tracking-tighter">
                                                    {(cartTotal * 0.95).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-2xl text-sm uppercase tracking-[0.1em] shadow-xl shadow-blue-200 transition-all active:scale-[0.98]">
                                    Concluir Pedido
                                </button>
                            </div>
                        </aside>
                    </form>
                )}
            </div>
        </div>
    );
}