import React from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types';
import { useFavorites } from '../context/FavoritesContext';
import { FIXED_BOLETO_DOWN_PAYMENT } from '../constants';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites();
  const favorite = isFavorite(product.id);

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (favorite) {
      removeFromFavorites(product.id);
    } else {
      addToFavorites(product);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const displayPrice = product.promoPrice || product.price;
  const formattedPrice = formatCurrency(displayPrice);
  const parts = formattedPrice.replace('R$', '').trim().split(',');
  const integerPart = parts[0];
  const decimalPart = parts[1] || '00';
  
  const isEligibleForBoletoInstallment = displayPrice > FIXED_BOLETO_DOWN_PAYMENT;
  const discountPercent = product.promoPrice ? Math.round(((product.price - product.promoPrice) / product.price) * 100) : 0;

  return (
    <div className="bg-white rounded-[24px] md:rounded-[32px] border border-zinc-100 shadow-sm hover:shadow-[0_20px_50px_rgba(0,0,0,0.1)] transition-all duration-500 flex flex-col group overflow-hidden h-full relative">
      
      {/* BADGE DE DESCONTO FLUTUANTE */}
      {discountPercent > 0 && (
        <div className="absolute top-3 left-3 md:top-5 md:left-5 bg-red-500 text-white text-[9px] md:text-[10px] font-black px-2 md:px-3 py-1 rounded-full z-20 shadow-lg animate-pulse">
          -{discountPercent}%
        </div>
      )}

      {/* ÁREA DA IMAGEM - Otimizada para Mobile */}
      <div className="relative p-4 md:p-8 bg-[#f9f9fb] overflow-hidden">
        <Link to={`/produto/${product.id}`} className="block aspect-square relative z-10">
          <img 
            className="w-full h-full object-contain mix-blend-multiply transition-transform duration-700 group-hover:scale-110" 
            src={product.defaultImage} 
            alt={product.name}
            loading="lazy"
          />
        </Link>
        
        {/* FAVORITO - Vidro (Backdrop Blur) */}
        <button 
          onClick={toggleFavorite} 
          className="absolute top-3 right-3 md:top-5 md:right-5 w-8 h-8 md:w-10 md:h-10 bg-white/60 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm border border-white/40 hover:bg-white hover:scale-110 transition-all z-20"
        >
          <i className={`fa-heart ${favorite ? 'fa-solid text-red-500' : 'fa-regular text-zinc-400'} text-xs md:text-base`}></i>
        </button>

        {/* EFEITO DE GLOW NO FUNDO (Sutil) */}
        <div className="absolute inset-0 bg-gradient-to-tr from-blue-50/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
      </div>

      {/* INFO DO PRODUTO */}
      <div className="p-4 md:p-6 flex flex-col flex-grow">
        
        {/* TAGS RESPONSIVAS */}
        <div className="flex flex-wrap items-center gap-2 mb-2 md:mb-3">
            <span className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md border ${
                product.condition === 'Novo' 
                ? 'bg-green-50 text-green-600 border-green-100' 
                : 'bg-zinc-50 text-zinc-500 border-zinc-200'
            }`}>
                {product.condition === 'Novo' ? 'Lacrado' : 'Seminovo'}
            </span>
            {product.freeShipping && (
                <span className="text-[8px] md:text-[9px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-1">
                   <div className="w-1 h-1 bg-blue-600 rounded-full animate-ping"></div> Frete Grátis
                </span>
            )}
        </div>

        {/* TITULO - Menor no Mobile */}
        <h5 className="text-zinc-800 font-bold text-xs md:text-sm mb-3 md:mb-4 line-clamp-2 leading-tight md:leading-snug group-hover:text-blue-600 transition-colors">
          <Link to={`/produto/${product.id}`}>{product.name}</Link>
        </h5>
        
        {/* PREÇO COM ESTILO APPLE-ISH */}
        <div className="mt-auto">
            {product.promoPrice && (
                <p className="text-[9px] md:text-[10px] text-zinc-400 line-through font-medium mb-0.5 md:mb-1">
                    {formatCurrency(product.price)}
                </p>
            )}
            
            <div className="flex items-start text-zinc-900 leading-none">
                <span className="text-[10px] md:text-xs font-black mt-1 mr-0.5 md:mr-1">R$</span>
                <span className="text-2xl md:text-3xl font-black tracking-tighter">{integerPart}</span>
                <span className="text-[10px] md:text-xs font-black mt-1">,{decimalPart}</span>
            </div>

            {/* PARCELAMENTO BOLETO - Mais compacto no celular */}
            {isEligibleForBoletoInstallment && (
              <div className="mt-3 flex items-center gap-2 py-1.5 md:py-2 px-2 md:px-3 bg-blue-50/50 rounded-xl border border-blue-100/50">
                <i className="fa-solid fa-barcode text-blue-400 text-[10px]"></i>
                <p className="text-[8px] md:text-[9px] font-bold text-blue-800 uppercase tracking-tight">
                  12x no <span className="underline decoration-blue-400">Boleto</span>
                </p>
              </div>
            )}
        </div>
      </div>
      
      {/* BOTÃO - Fixado no rodapé no mobile ou hover no desktop */}
      <div className="px-4 md:px-6 pb-4 md:pb-6 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition-all duration-300">
          <Link 
            to={`/produto/${product.id}`}
            className="w-full bg-zinc-900 text-white text-[10px] font-black uppercase tracking-widest py-3 md:py-3.5 rounded-xl flex items-center justify-center gap-2 hover:bg-blue-600 active:scale-95 transition-all shadow-lg shadow-zinc-200"
          >
            Ver detalhes
          </Link>
      </div>
    </div>
  );
};

export default React.memo(ProductCard);