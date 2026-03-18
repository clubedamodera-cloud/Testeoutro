import React, { useState, useMemo, FC, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Product, Order, Category } from '../types';
import Modal from '../components/Modal';

const formatCurrency = (value: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

const AdminDashboard: FC = () => {
    const navigate = useNavigate();
    // Adicionamos fallbacks para evitar tela preta se o context vier vazio
    const {
        orders = [],
        products = [],
        categories = [],
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus
    } = useStore();

    const [activePage, setActivePage] = useState<'dashboard' | 'products' | 'orders'>('dashboard');
    const [isProductModalOpen, setIsProductModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any>(null);

    useEffect(() => {
        if (localStorage.getItem('isAdminAuthenticated') !== 'true') navigate('/admin/login');
    }, [navigate]);

    // Lógica para salvar Produto com Suporte a Múltiplas Imagens e Variações
    const handleSaveProduct = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);

        // Transformar string de imagens (separada por vírgula) em Array
        const imgsInput = (fd.get('images') as string) || '';
        const imagesArray = imgsInput.split(',').map(img => img.trim()).filter(i => i !== '');

        const productData: any = {
            id: editingProduct?.id || Date.now().toString(),
            name: fd.get('name'),
            condition: fd.get('condition'),
            price: Number(fd.get('price')),
            promoPrice: Number(fd.get('promoPrice')) || null,
            stock: Number(fd.get('stock')),
            category: fd.get('category'),
            images: imagesArray,
            defaultImage: imagesArray[0] || '',
            availableColors: ((fd.get('colors') as string) || '').split(',').map(c => c.trim()),
            technicalSpecs: {
                processor: fd.get('spec_cpu'),
                screen: fd.get('spec_tela'),
                battery: fd.get('spec_bat')
            },
            description: fd.get('description'),
            salesCount: editingProduct?.salesCount || 0
        };

        if (editingProduct?.id) {
            updateProduct(productData);
        } else {
            addProduct(productData);
        }

        setIsProductModalOpen(false);
        setEditingProduct(null);
    };

    return (
        <div className="flex h-screen bg-[#0a0a0b] text-gray-100 overflow-hidden font-sans">
            {/* Sidebar Dark */}
            <aside className="w-64 bg-[#121214] border-r border-white/5 flex flex-col">
                <div className="p-8 font-black text-xl text-blue-500 tracking-tighter uppercase">Apple Hub Admin</div>
                <nav className="flex-1 px-4 space-y-2">
                    <button onClick={() => setActivePage('dashboard')} className={`w-full text-left p-4 rounded-2xl font-bold text-sm ${activePage === 'dashboard' ? 'bg-blue-600 shadow-lg' : 'hover:bg-white/5'}`}>📊 Dashboard</button>
                    <button onClick={() => setActivePage('orders')} className={`w-full text-left p-4 rounded-2xl font-bold text-sm ${activePage === 'orders' ? 'bg-blue-600 shadow-lg' : 'hover:bg-white/5'}`}>📦 Pedidos</button>
                    <button onClick={() => setActivePage('products')} className={`w-full text-left p-4 rounded-2xl font-bold text-sm ${activePage === 'products' ? 'bg-blue-600 shadow-lg' : 'hover:bg-white/5'}`}>📱 Produtos</button>
                </nav>
            </aside>

            {/* Conteúdo */}
            <main className="flex-1 overflow-y-auto p-10 bg-[#0a0a0b]">
                {activePage === 'dashboard' && (
                    <div className="space-y-8 animate-in fade-in duration-700">
                        <div>
                            <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Painel de Controle</h2>
                            <p className="text-gray-500 text-sm">Resumo financeiro da loja.</p>
                        </div>

                        {/* CARDS COM CÁLCULO DIRETO (EVITA ERRO DE VARIÁVEL) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-[#121214] p-8 rounded-[32px] border border-white/5 shadow-2xl">
                                <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2">Faturamento Bruto</p>
                                <p className="text-4xl font-black text-white">
                                    {/* O cálculo é feito aqui dentro para garantir que não dê erro de referência */}
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(
                                        orders.reduce((acc, o) => acc + (Number(o?.total) || 0), 0)
                                    )}
                                </p>
                            </div>

                            <div className="bg-[#121214] p-8 rounded-[32px] border border-white/5 shadow-2xl">
                                <p className="text-[10px] font-black text-purple-500 uppercase tracking-widest mb-2">Total de Pedidos</p>
                                <p className="text-4xl font-black text-white">
                                    {orders.length}
                                </p>
                            </div>
                        </div>

                        {/* LISTA DE VENDAS RECENTES */}
                        <div className="bg-[#121214] border border-white/5 rounded-[32px] p-8 shadow-2xl">
                            <h3 className="font-black text-lg text-white mb-6">⏱️ Vendas Recentes</h3>
                            <div className="space-y-4">
                                {orders.length > 0 ? (
                                    [...orders].reverse().slice(0, 5).map((order: any) => (
                                        <div key={order.orderId || Math.random()} className="flex items-center justify-between p-4 border-b border-white/5 last:border-none">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center text-white text-[10px] font-black">
                                                    {order?.shippingInfo?.name?.charAt(0) || 'U'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-white">{order?.shippingInfo?.name || 'Cliente'}</p>
                                                    <p className="text-[10px] text-gray-500 uppercase">{order?.status || 'pendente'}</p>
                                                </div>
                                            </div>
                                            <p className="font-black text-green-500">
                                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order?.total || 0)}
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-600 italic text-sm text-center py-4">Nenhuma venda encontrada.</p>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activePage === 'orders' && (
                    <div className="space-y-4 animate-in fade-in duration-500">
                        <h2 className="text-2xl font-black mb-6 text-white">Central de Pedidos</h2>

                        {/* Verificação se existem pedidos no array */}
                        {orders && orders.length > 0 ? (
                            orders.map((order: any) => (
                                <div key={order.orderId || Math.random()} className="bg-[#121214] border border-white/5 rounded-2xl p-6 hover:border-blue-500/30 transition-all">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                                        {/* 1. Dados do Cliente (Blindado) */}
                                        <div className="space-y-1">
                                            <p className="font-black text-lg text-white">
                                                {order?.shippingInfo?.name || order?.customerName || 'Cliente Sem Nome'}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {order?.shippingInfo?.email || 'Sem Email'}
                                                <span className="mx-2">|</span>
                                                CPF: {order?.shippingInfo?.cpf || '---'}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                <i className="fa-solid fa-phone mr-2 text-[10px]"></i>
                                                {order?.shippingInfo?.phone || 'Sem Telefone'}
                                            </p>
                                        </div>

                                        {/* 2. Endereço e Pagamento (Blindado) */}
                                        <div className="text-xs text-gray-400 space-y-1">
                                            <p className="font-bold text-white uppercase text-[10px] mb-2 tracking-widest opacity-50">Logística e Pagamento</p>
                                            <p>
                                                {order?.shippingInfo?.address || 'Endereço n/a'}, {order?.shippingInfo?.number || 'S/N'}
                                            </p>
                                            <p>
                                                {order?.shippingInfo?.neighborhood || ''}
                                                {order?.shippingInfo?.city ? ` - ${order.shippingInfo.city}/${order.shippingInfo.state}` : ''}
                                            </p>
                                            <div className="pt-2">
                                                <span className="bg-blue-500/10 text-blue-500 font-bold px-2 py-1 rounded uppercase">
                                                    Pagamento: {order?.paymentMethod || 'PIX'}
                                                </span>
                                            </div>
                                        </div>

                                        {/* 3. Valor Total e Alteração de Status */}
                                        <div className="lg:text-right flex flex-col justify-between items-end">
                                            <div>
                                                <p className="text-[10px] font-black text-gray-500 uppercase">Total do Pedido</p>
                                                <p className="text-2xl font-black text-white">
                                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(order?.total || 0)}
                                                </p>
                                            </div>

                                            <div className="mt-4 w-full md:w-auto">
                                                <select
                                                    value={order.status}
                                                    onChange={(e) => updateOrderStatus?.(order.orderId, e.target.value)}
                                                    className="w-full bg-[#1c1c1f] text-[11px] font-black uppercase rounded-xl px-4 py-3 border-none outline-none cursor-pointer hover:bg-[#252529] transition-colors text-white"
                                                >
                                                    <option value="pendente">⏳ Aguardando Pagamento</option>
                                                    <option value="aprovado">✅ Pagamento Aprovado</option>
                                                    <option value="despachado">🚚 Produto Enviado</option>
                                                    <option value="entregue">🏁 Pedido Entregue</option>
                                                    <option value="cancelado">❌ Pedido Cancelado</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            /* Mensagem caso o banco de dados retorne vazio */
                            <div className="bg-[#121214] border border-dashed border-white/10 rounded-3xl p-20 text-center">
                                <i className="fa-solid fa-box-open text-4xl text-gray-700 mb-4"></i>
                                <p className="text-gray-500 font-medium">Nenhum pedido encontrado no sistema.</p>
                            </div>
                        )}
                    </div>
                )}

                {activePage === 'products' && (
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <h2 className="text-2xl font-black">Gerenciar Loja</h2>
                            <button onClick={() => { setEditingProduct(null); setIsProductModalOpen(true); }} className="bg-blue-600 px-6 py-3 rounded-2xl font-black">+ Novo Produto</button>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {products.map(p => (
                                <div key={p.id} className="bg-[#121214] border border-white/5 rounded-2xl p-4">
                                    <img src={p.defaultImage} className="w-full aspect-square object-contain bg-[#1c1c1f] rounded-xl mb-4 p-2" alt="" />
                                    <p className="font-bold text-sm truncate">{p.name}</p>
                                    <p className="text-blue-500 font-black">{formatCurrency(p.price)}</p>
                                    <div className="flex gap-2 mt-4">
                                        <button onClick={() => { setEditingProduct(p); setIsProductModalOpen(true); }} className="flex-1 bg-white/5 p-2 rounded-lg text-[10px] font-bold">EDITAR</button>
                                        <button onClick={() => deleteProduct(p.id)} className="p-2 text-red-500 bg-red-500/10 rounded-lg">🗑️</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            {/* Modal de Produto - Inspirado na sua print de Edição */}
            {isProductModalOpen && (
                <Modal title={editingProduct ? "Editar Produto" : "Novo Produto"} isOpen={true} onClose={() => setIsProductModalOpen(false)} maxWidth="max-w-4xl">
                    <form onSubmit={handleSaveProduct} className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <label className="text-[10px] font-bold uppercase text-gray-500">Informações Principais</label>
                                <input name="name" defaultValue={editingProduct?.name} placeholder="Título do Produto" className="w-full bg-[#1c1c1f] rounded-xl p-4 text-sm border-none" required />
                                <div className="grid grid-cols-2 gap-4">
                                    <input name="price" type="number" defaultValue={editingProduct?.price} placeholder="Valor (R$)" className="w-full bg-[#1c1c1f] rounded-xl p-4 text-sm border-none" required />
                                    <input name="promoPrice" type="number" defaultValue={editingProduct?.promoPrice} placeholder="Comparação (Opcional)" className="w-full bg-[#1c1c1f] rounded-xl p-4 text-sm border-none" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <select name="condition" defaultValue={editingProduct?.condition} className="w-full bg-[#1c1c1f] rounded-xl p-4 text-sm border-none">
                                        <option value="Novo">Novo / Lacrado</option>
                                        <option value="Seminovo">Seminovo</option>
                                    </select>
                                    <input name="stock" type="number" defaultValue={editingProduct?.stock} placeholder="Estoque" className="w-full bg-[#1c1c1f] rounded-xl p-4 text-sm border-none" required />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <label className="text-[10px] font-bold uppercase text-gray-500">Imagens e Estilo</label>
                                <textarea name="images" defaultValue={editingProduct?.images?.join(', ')} placeholder="URLs das Imagens (Separe por vírgula)" className="w-full bg-[#1c1c1f] rounded-xl p-4 text-sm border-none h-24" required />
                                <input name="colors" defaultValue={editingProduct?.availableColors?.join(', ')} placeholder="Cores/Variantes (Ex: Azul, Preto, 128GB)" className="w-full bg-[#1c1c1f] rounded-xl p-4 text-sm border-none" />
                                <select name="category" defaultValue={editingProduct?.category} className="w-full bg-[#1c1c1f] rounded-xl p-4 text-sm border-none">
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-white/5 space-y-4">
                            <label className="text-[10px] font-bold uppercase text-gray-500">Especificações Técnicas</label>
                            <div className="grid grid-cols-3 gap-4">
                                <input name="spec_cpu" defaultValue={editingProduct?.technicalSpecs?.processor} placeholder="Processador" className="bg-[#1c1c1f] rounded-xl p-4 text-xs border-none" />
                                <input name="spec_tela" defaultValue={editingProduct?.technicalSpecs?.screen} placeholder="Tela" className="bg-[#1c1c1f] rounded-xl p-4 text-xs border-none" />
                                <input name="spec_bat" defaultValue={editingProduct?.technicalSpecs?.battery} placeholder="Bateria" className="bg-[#1c1c1f] rounded-xl p-4 text-xs border-none" />
                            </div>
                        </div>

                        <button type="submit" className="w-full py-5 bg-blue-600 text-white font-black rounded-2xl shadow-xl hover:bg-blue-700 transition-all uppercase">
                            Salvar Alterações no Site
                        </button>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default AdminDashboard;