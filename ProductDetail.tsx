import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';

const ProductDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { products, checkLimit, limiteAprovado, showConsultModal } = useStore(); 
    const navigate = useNavigate();
    const { addToCart, cartTotal } = useCart(); 
    const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites();
    
    const [product, setProduct] = useState<Product | null>(null);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [boletoInstallments, setBoletoInstallments] = useState(12);

    const favorite = useMemo(() => (product ? isFavorite(product.id) : false), [product, isFavorite]);

    const relatedProducts = useMemo(() => {
        if (!product) return [];
        return products
            .filter(p => p.category === product.category && p.id !== product.id)
            .slice(0, 4);
    }, [products, product]);

    useEffect(() => {
        const foundProduct = products.find(p => p.id === id);
        if (foundProduct) {
            setProduct(foundProduct);
            setCurrentImageIndex(0);
            setQuantity(1);
        } else {
            navigate('/catalogo');
        }
    }, [id, products, navigate]);

    const galleryImages = useMemo(() => {
        if (!product) return [];
        const images = [{ color: null, image: product.defaultImage, name: product.name }];
        product.availableColors.forEach(color => {
            if (!images.some(img => img.image === color.image)) {
                images.push({ color: color, image: color.image, name: color.name });
            }
        });
        return images;
    }, [product]);

    const selectedColor = useMemo(() => {
        if (!product) return null;
        return galleryImages[currentImageIndex]?.color || product.availableColors[0];
    }, [galleryImages, currentImageIndex, product]);

    const ENTRADA_FIXA = 350.00;
    const unitPrice = product ? (product.promoPrice || product.price) : 0;
    const totalPrice = unitPrice * quantity;
    const isEligibleForBoleto = totalPrice > ENTRADA_FIXA;
    const remainingBalance = totalPrice - ENTRADA_FIXA;
    const installmentValue = remainingBalance / boletoInstallments;

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    };

    const handleAction = async (type: 'cart' | 'buy') => {
        if (!product || !selectedColor) return;
        if (limiteAprovado === 0) {
            showConsultModal(totalPrice); 
            return;
        }
        const hasLimit = await checkLimit(cartTotal, totalPrice);
        if (hasLimit) {
            addToCart(product, selectedColor, quantity);
            navigate(type === 'buy' ? '/checkout' : '/carrinho');
        }
    };

    if (!product) return <div className="flex justify-center items-center h-screen text-zinc-400">Carregando experiência...</div>;

    const [currencySymbol, fullValue] = formatCurrency(totalPrice).split(/\s/);
    const [integerPart, decimalPart] = fullValue.split(',');

    return (
        <div className="bg-[#FBFBFD] min-h-screen font-sans">
            <div className="container mx-auto px-4 py-6 md:py-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    
                    {/* Galeria de Fotos (Responsiva) */}
                    <div className="lg:col-span-7 space-y-4 md:space-y-6">
                        <div className="relative aspect-square bg-white rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden shadow-sm border border-zinc-100 flex items-center justify-center p-6 md:p-12 group">
                            <img 
                                src={galleryImages[currentImageIndex]?.image} 
                                alt={product.name} 
                                className="w-full h-full object-contain transition-transform duration-700 group-hover:scale-105" 
                            />
                            
                            {/* Setas apenas visíveis se houver mais de uma imagem */}
                            {galleryImages.length > 1 && (
                                <div className="absolute inset-x-2 md:inset-x-4 top-1/2 -translate-y-1/2 flex justify-between opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => setCurrentImageIndex(prev => (prev - 1 + galleryImages.length) % galleryImages.length)} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-md shadow-md flex items-center justify-center">
                                        <i className="fa-solid fa-chevron-left text-zinc-800"></i>
                                    </button>
                                    <button onClick={() => setCurrentImageIndex(prev => (prev + 1) % galleryImages.length)} className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/90 backdrop-blur-md shadow-md flex items-center justify-center">
                                        <i className="fa-solid fa-chevron-right text-zinc-800"></i>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Thumbs com Scroll Horizontal no Mobile */}
                        <div className="flex gap-3 overflow-x-auto pb-2 px-1 scrollbar-hide snap-x">
                            {galleryImages.map((img, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => setCurrentImageIndex(i)} 
                                    className={`flex-shrink-0 w-16 h-16 md:w-24 md:h-24 rounded-xl md:rounded-2xl bg-white border-2 transition-all p-2 snap-start ${currentImageIndex === i ? 'border-blue-600 ring-2 ring-blue-50' : 'border-transparent'}`}
                                >
                                    <img src={img.image} alt="" className="w-full h-full object-contain" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Informações de Compra */}
                    <div className="lg:col-span-5 lg:sticky lg:top-24">
                        <div className="flex items-center gap-3 mb-3">
                            <span className="px-2 py-0.5 text-[9px] font-black uppercase tracking-widest bg-blue-600 text-white rounded-full">
                                {product.condition}
                            </span>
                            <span className="text-zinc-400 text-[10px] font-bold italic">Iphone Store Verified</span>
                        </div>

                        <div className="flex justify-between items-start gap-4 mb-4">
                            <h1 className="text-3xl md:text-5xl font-bold text-zinc-900 tracking-tight leading-tight">
                                {product.name}
                            </h1>
                            <button 
                                onClick={() => favorite ? removeFromFavorites(product.id) : addToFavorites(product)}
                                className={`w-10 h-10 md:w-12 md:h-12 flex-shrink-0 rounded-full flex items-center justify-center transition-all ${favorite ? 'bg-red-50 text-red-500' : 'bg-zinc-100 text-zinc-400'}`}
                            >
                                <i className={`fa-${favorite ? 'solid' : 'regular'} fa-heart text-lg md:text-xl`}></i>
                            </button>
                        </div>

                        {/* Preço */}
                        <div className="mb-6">
                            <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Preço Exclusivo</p>
                            <div className="flex items-start text-zinc-900">
                                <span className="text-lg font-medium mt-1 md:mt-2 mr-1">{currencySymbol}</span>
                                <span className="text-5xl md:text-7xl font-black tracking-tighter">{integerPart}</span>
                                <span className="text-xl md:text-2xl font-bold mt-1 md:mt-2">,{decimalPart}</span>
                            </div>
                        </div>

                        {/* Bloco de Financiamento */}
                        {isEligibleForBoleto && (
                            <div className="bg-white p-5 md:p-6 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-zinc-100 mb-6">
                                <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <i className="fa-solid fa-shield-check"></i> Plano de Acesso Iphone Store
                                </h3>
                                <div className="flex items-end justify-between gap-2">
                                    <div>
                                        <p className="text-[9px] text-zinc-400 uppercase font-bold">Entrada</p>
                                        <p className="text-lg font-bold text-zinc-900">{formatCurrency(ENTRADA_FIXA)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] text-zinc-400 uppercase font-bold">Saldo {boletoInstallments}x</p>
                                        <p className="text-2xl md:text-3xl font-black text-blue-600 tracking-tighter italic leading-none">
                                            {formatCurrency(installmentValue)}
                                        </p>
                                    </div>
                                </div>
                                <select 
                                    value={boletoInstallments} 
                                    onChange={(e) => setBoletoInstallments(Number(e.target.value))}
                                    className="w-full mt-4 bg-zinc-50 border-none rounded-xl p-3 text-xs font-bold text-zinc-600 outline-none appearance-none"
                                >
                                    {[12, 18, 24, 36].map(n => <option key={n} value={n}>Financiar saldo em {n} meses</option>)}
                                </select>
                            </div>
                        )}

                        {/* Cores e Qtd (Lado a lado) */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                            <div className="bg-white p-3 md:p-4 rounded-xl border border-zinc-100">
                                <p className="text-[9px] font-bold text-zinc-400 uppercase mb-2">Cor</p>
                                <div className="flex flex-wrap gap-2">
                                    {product.availableColors.map(color => (
                                        <button 
                                            key={color.name}
                                            onClick={() => {
                                                const idx = galleryImages.findIndex(img => img.image === color.image);
                                                if(idx !== -1) setCurrentImageIndex(idx);
                                            }}
                                            className={`h-6 w-6 md:h-8 md:w-8 rounded-full border-2 transition-all ${selectedColor?.name === color.name ? 'border-blue-500 scale-110 shadow-md' : 'border-transparent'}`}
                                            style={{ backgroundColor: color.hex }}
                                            title={color.name}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="bg-white p-3 md:p-4 rounded-xl border border-zinc-100 flex flex-col justify-between">
                                <p className="text-[9px] font-bold text-zinc-400 uppercase">Qtd</p>
                                <div className="flex items-center justify-between">
                                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-lg font-bold text-blue-600">－</button>
                                    <span className="font-black text-zinc-900">{quantity}</span>
                                    <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="text-lg font-bold text-blue-600">＋</button>
                                </div>
                            </div>
                        </div>

                        {/* Botões de Ação */}
                        <div className="flex flex-col gap-3">
                            <button 
                                onClick={() => handleAction('buy')}
                                className="w-full bg-zinc-900 text-white py-4 md:py-5 rounded-full font-black text-base md:text-lg transition-all active:scale-95 shadow-lg shadow-zinc-200"
                            >
                                {limiteAprovado === 0 ? 'CONSULTAR E COMPRAR' : 'FINALIZAR AGORA'}
                            </button>
                            <button 
                                onClick={() => handleAction('cart')}
                                className="w-full bg-white text-zinc-900 border-2 border-zinc-900 py-4 md:py-5 rounded-full font-bold text-base md:text-lg transition-all"
                            >
                                ADICIONAR AO CARRINHO
                            </button>
                        </div>

                        <p className="text-center text-[9px] text-zinc-400 uppercase font-bold tracking-widest mt-6 pb-8 md:pb-0">
                            <i className="fa-solid fa-truck-fast mr-2"></i> Entrega Expressa Segurada para todo Brasil
                        </p>
                    </div>
                </div>
            </div>

            {/* Relacionados (Ajustado para 2 colunas no Mobile) */}
            {relatedProducts.length > 0 && (
                <section className="py-12 md:py-24 bg-white border-t border-zinc-100">
                    <div className="container mx-auto px-4">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 md:mb-12 gap-2">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-black tracking-tighter uppercase italic text-zinc-900">
                                    TALVEZ VOCÊ GOSTE
                                </h2>
                                <p className="text-zinc-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest mt-1">
                                    Produtos que combinam com seu {product.name.split(' ')[0]}
                                </p>
                            </div>
                            <button 
                                onClick={() => navigate('/catalogo')}
                                className="text-[9px] font-black uppercase border-b-2 border-zinc-900 pb-1 text-zinc-900"
                            >
                                Ver catálogo
                            </button>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
                            {relatedProducts.map(related => (
                                <div 
                                    key={related.id} 
                                    onClick={() => {
                                        navigate(`/produto/${related.id}`);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="group cursor-pointer"
                                >
                                    <div className="aspect-square bg-[#FBFBFD] rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 mb-3 overflow-hidden border border-transparent group-hover:border-zinc-200 transition-all">
                                        <img 
                                            src={related.defaultImage} 
                                            alt={related.name} 
                                            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                                        />
                                    </div>
                                    <h3 className="font-bold text-xs md:text-sm text-zinc-900 mb-1 line-clamp-1">{related.name}</h3>
                                    <p className="text-blue-600 font-black text-xs">
                                        {formatCurrency(related.promoPrice || related.price)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};

export default ProductDetail;