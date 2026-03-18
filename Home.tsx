import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import Modal from '../components/Modal';
import PreApprovalGate from '../components/PreApprovalGate';

const Home: React.FC = () => {
    const { products, atualizarConsultaCredito } = useStore();
    const [isBoletoModalOpen, setIsBoletoModalOpen] = useState(false);
    const [hasCredit, setHasCredit] = useState(false);
    const [userName, setUserName] = useState('');
    const [userLimit, setUserLimit] = useState(0);
    const [showGate, setShowGate] = useState(false);

    useEffect(() => {
        const savedLimit = localStorage.getItem('cliente_limite');
        const savedName = localStorage.getItem('cliente_nome');
        if (savedLimit) {
            setHasCredit(true);
            setUserName(savedName || 'Membro');
            setUserLimit(Number(savedLimit));
            setShowGate(false);
        } else {
            setShowGate(true);
        }
    }, []);

    const handleApproval = (nome: string, limite: number, cpf: string) => {
        atualizarConsultaCredito(nome, cpf);
        setHasCredit(true);
        setUserName(nome);
        setUserLimit(limite);
        setShowGate(false);
    };

    // Função para resetar e fazer nova consulta
    const handleNewSearch = () => {
        localStorage.clear();
        window.location.reload();
    };

    const featuredProducts = useMemo(() => products.slice(0, 8), [products]);

    return (
        <div className="min-h-screen bg-[#FBFBFD] text-zinc-900 font-sans">
            {showGate && <PreApprovalGate onApproved={handleApproval} onClose={() => setShowGate(false)} />}

            <div className={showGate ? "blur-3xl opacity-40 scale-105 transition-all duration-1000" : "transition-all duration-1000"}>

                {/* HERO SECTION */}
                <header className="relative pt-24 md:pt-32 pb-16 md:pb-24 px-6 overflow-hidden">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(circle_at_center,_#e5e7eb_0%,_transparent_70%)] opacity-50 pointer-events-none"></div>

                    <div className="container mx-auto text-center relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-200 mb-8 shadow-sm">
                            <span className={`w-2 h-2 rounded-full ${hasCredit ? 'bg-green-500 animate-pulse' : 'bg-zinc-300'}`}></span>
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
                                {hasCredit ? `Acesso Autorizado: ${userName.split(' ')[0]}` : 'Sistema de Crédito Apple Online'}
                            </span>
                        </div>

                        <h1 className="text-5xl md:text-[130px] font-black tracking-tighter leading-[0.9] mb-8 text-zinc-900">
                            APPLE<br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-b from-zinc-900 to-zinc-400">
                                ECOSYSTEM.
                            </span>
                        </h1>

                        <p className="text-zinc-500 text-lg md:text-2xl font-medium max-w-2xl mx-auto mb-12">
                            Iphones, MacBooks e iPads selecionados.
                            <span className="block text-zinc-900 font-bold">No boleto, sem comprometer seu cartão.</span>
                        </p>

                        <div className="flex flex-wrap justify-center gap-4">
                            <Link to="/catalogo" className="inline-block px-12 py-5 bg-black text-white rounded-full font-black text-xs uppercase tracking-[0.2em] hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                Explorar Coleção
                            </Link>
                            
                            {hasCredit ? (
                                <>
                                    <button onClick={() => setIsBoletoModalOpen(true)} className="inline-block px-12 py-5 bg-white border border-zinc-200 text-zinc-900 rounded-full font-black text-xs uppercase tracking-[0.2em] hover:shadow-md hover:-translate-y-1 transition-all duration-300">
                                        Ver Saldo
                                    </button>
                                    <button onClick={handleNewSearch} className="inline-block px-8 py-5 text-zinc-400 font-black text-[10px] uppercase tracking-[0.2em] hover:text-zinc-900 transition-all duration-300">
                                        Nova Consulta
                                    </button>
                                </>
                            ) : (
                                <button onClick={() => setShowGate(true)} className="inline-block px-12 py-5 bg-white border border-zinc-200 text-zinc-900 rounded-full font-black text-xs uppercase tracking-[0.2em] hover:shadow-md transition-all duration-300">
                                    Ativar Crédito
                                </button>
                            )}
                        </div>
                    </div>
                </header>

                {/* BENTO GRID - APENAS TEMA CLARO */}
                <section className="container mx-auto px-6 py-10">
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">

                        {/* BLOCO PRINCIPAL */}
                        <div className="col-span-2 md:col-span-2 lg:col-span-3 p-8 bg-white rounded-[2.5rem] border border-zinc-100 flex flex-col justify-between min-h-[300px] shadow-sm hover:shadow-md transition-all">
                            <div>
                                <div className="w-10 h-10 bg-zinc-50 rounded-full flex items-center justify-center mb-6">
                                    <i className="fa-solid fa-bolt-lightning text-zinc-900 text-sm"></i>
                                </div>
                                <h3 className="text-2xl md:text-4xl font-black tracking-tighter leading-none mb-4">
                                    Seu CPF vale <br />
                                    <span className="text-zinc-400">mais que dinheiro.</span>
                                </h3>
                                <p className="text-zinc-500 text-xs md:text-sm font-medium max-w-xs">
                                    Liberação em até 12x no boleto bancário.
                                </p>
                            </div>
                            <button
                                onClick={() => hasCredit ? setIsBoletoModalOpen(true) : setShowGate(true)}
                                className="w-fit px-8 py-3 bg-zinc-900 text-white rounded-full font-bold text-[10px] uppercase tracking-widest mt-6"
                            >
                                {hasCredit ? "Consultar Saldo" : "Ativar Limite"}
                            </button>
                        </div>

                        {/* BLOCO SEGURANÇA */}
                        <div className="col-span-2 md:col-span-2 lg:col-span-3 p-8 bg-zinc-100 rounded-[2.5rem] flex flex-col justify-between min-h-[300px]">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                <i className="fa-regular fa-file-lines"></i>
                            </div>
                            <div>
                                <h3 className="text-xl md:text-2xl font-black tracking-tighter mb-2 uppercase italic">Iphone Store Certified</h3>
                                <div className="flex flex-col gap-1 text-[10px] font-bold text-zinc-500 uppercase">
                                    <span><i className="fa-solid fa-circle-check text-green-500 mr-2"></i> Auditoria de 30 Pontos</span>
                                    <span><i className="fa-solid fa-circle-check text-green-500 mr-2"></i> 1 Ano de Garantia</span>
                                </div>
                            </div>
                        </div>

                        {/* BLOCOS MENORES */}
                        <div className="col-span-1 md:col-span-2 p-8 bg-white rounded-[2rem] border border-zinc-100 flex flex-col items-center justify-center gap-3">
                            <i className="fa-solid fa-truck-fast text-lg"></i>
                            <h4 className="font-black uppercase text-[10px] tracking-widest">Entrega Expressa</h4>
                        </div>

                        <div className="col-span-1 md:col-span-2 p-8 bg-black text-white rounded-[2rem] flex flex-col items-center justify-center gap-3">
                            <i className="fa-brands fa-whatsapp text-lg"></i>
                            <h4 className="font-black uppercase text-[10px] tracking-widest">Suporte 24h</h4>
                        </div>

                        <div className="col-span-2 p-8 bg-gradient-to-br from-zinc-100 to-zinc-200 text-zinc-900 rounded-[2rem] flex flex-row md:flex-col items-center justify-center gap-4">
                            <i className="fa-solid fa-barcode text-xl"></i>
                            <div className="text-left md:text-center">
                                <h4 className="font-black uppercase text-[10px] tracking-widest leading-none">Boleto Parcelado</h4>
                                <p className="text-[9px] text-zinc-500 font-bold uppercase mt-1">Aprovação imediata</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* PRODUCT SHOWCASE - GRID NORMAL */}
                <main className="py-16 bg-white">
                    <div className="container mx-auto px-6">
                        <div className="flex justify-between items-end mb-12">
                            <div>
                                <h2 className="text-3xl md:text-4xl font-black tracking-tighter uppercase">Populares</h2>
                                <p className="text-zinc-400 font-bold text-[10px] tracking-[0.3em] mt-2 uppercase">Destaques Apple</p>
                            </div>
                            <Link to="/catalogo" className="text-[10px] font-black uppercase border-b-2 border-black pb-1">Ver todos</Link>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-10">
                            {featuredProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    </div>
                </main>

                {/* FLOATING STATUS BAR */}
                {hasCredit && (
                    <div className="fixed bottom-8 left-0 w-full z-50 px-6">
                        <div className="container mx-auto max-w-2xl bg-white/90 backdrop-blur-xl border border-zinc-200 p-4 rounded-full shadow-2xl flex justify-between items-center px-8">
                            <div className="flex flex-col">
                                <span className="text-[8px] text-zinc-400 font-black uppercase tracking-widest">Limite Disponível</span>
                                <span className="text-xl font-black tracking-tighter">
                                    {userLimit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                </span>
                            </div>
                            <button onClick={() => setIsBoletoModalOpen(true)} className="bg-black text-white px-8 py-3 rounded-full font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all">
                                Minha Conta
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* MODAL */}
            <Modal title="" isOpen={isBoletoModalOpen} onClose={() => setIsBoletoModalOpen(false)}>
                <div className="bg-white p-10 rounded-[3rem] text-center max-w-sm mx-auto">
                    <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <i className="fa-brands fa-apple text-2xl"></i>
                    </div>
                    <h2 className="text-xl font-black uppercase tracking-tighter mb-8 text-zinc-900">Conta Iphone Store</h2>

                    <div className="space-y-4 mb-10 text-left">
                        <div className="p-6 bg-zinc-50 rounded-3xl border border-zinc-100">
                            <span className="text-[9px] text-zinc-400 font-black uppercase block mb-1">Titular</span>
                            <span className="text-base font-bold uppercase">{userName}</span>
                        </div>
                        <div className="p-6 bg-black text-white rounded-3xl shadow-xl">
                            <span className="text-[9px] opacity-60 font-black uppercase block mb-1">Limite Aprovado</span>
                            <span className="text-3xl font-black tracking-tighter">
                                {userLimit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </span>
                        </div>
                    </div>

                    <button onClick={() => setIsBoletoModalOpen(false)} className="w-full py-4 bg-zinc-100 text-zinc-900 font-black uppercase text-[10px] tracking-widest rounded-full">
                        Fechar Janela
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default Home;