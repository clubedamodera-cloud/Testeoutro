import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#FBFBFD] text-zinc-900 pt-20 pb-10 border-t border-zinc-200">
      <div className="container mx-auto px-6">
        
        {/* Grid Principal */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
          
          {/* Coluna Brand - Ocupa 4 colunas */}
          <div className="md:col-span-4">
            <Link to="/" className="flex items-center gap-2 mb-6 group">
              <div className="w-7 h-7 bg-black rounded flex items-center justify-center transition-transform group-hover:rotate-12">
                <i className="fa-brands fa-apple text-white text-lg"></i>
              </div>
              <span className="text-lg font-black tracking-tighter uppercase">Iphone <span className="text-blue-600">Store</span></span>
            </Link>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-xs font-medium">
              A maior curadoria de iPhones e ecossistema Apple do Brasil. Tecnologia de ponta com o crédito que você merece.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="#" className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-600 hover:bg-black hover:text-white transition-all"><i className="fa-brands fa-instagram text-xs"></i></a>
              <a href="#" className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-600 hover:bg-black hover:text-white transition-all"><i className="fa-brands fa-whatsapp text-xs"></i></a>
              <a href="#" className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-600 hover:bg-black hover:text-white transition-all"><i className="fa-brands fa-tiktok text-xs"></i></a>
            </div>
          </div>

          {/* Coluna Navegação - 2 colunas */}
          <div className="md:col-span-2">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-zinc-400">Navegação</h4>
            <ul className="space-y-3">
              <li><Link to="/" className="text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors">Início</Link></li>
              <li><Link to="/catalogo" className="text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors">Catálogo</Link></li>
              <li><Link to="/sobre-nos" className="text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors">Sobre Nós</Link></li>
              <li><Link to="/contato" className="text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors">Contato</Link></li>
            </ul>
          </div>

          {/* Coluna Jurídico - 2 colunas */}
          <div className="md:col-span-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-zinc-400">Políticas & Suporte</h4>
            <ul className="space-y-3">
              <li><Link to="/politica-de-privacidade" className="text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors">Privacidade</Link></li>
              <li><Link to="/termos-de-servico" className="text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors">Termos de Uso</Link></li>
              <li><Link to="/politica-de-trocas" className="text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors">Trocas e Devoluções</Link></li>
              <li><Link to="/rastrear-pedido" className="text-xs font-bold text-zinc-600 hover:text-blue-600 transition-colors">Rastrear Pedido</Link></li>
            </ul>
          </div>

          {/* Coluna Contato - 3 colunas */}
          <div className="md:col-span-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] mb-6 text-zinc-400">Atendimento</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <i className="fa-solid fa-location-dot mt-1 text-blue-600"></i>
                <p className="text-xs font-bold text-zinc-600 leading-tight">Av. Paulista, 1000 - Bela Vista, São Paulo/SP</p>
              </div>
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-envelope text-blue-600"></i>
                <p className="text-xs font-bold text-zinc-600">contato@iphonestore.com</p>
              </div>
              <div className="flex items-center gap-3">
                <i className="fa-solid fa-phone text-blue-600"></i>
                <p className="text-xs font-bold text-zinc-600">(11) 99999-8888</p>
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé Final */}
        <div className="border-t border-zinc-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
            &copy; {new Date().getFullYear()} Iphone Store. Todos os direitos reservados.
          </div>
          
          {/* Métodos de Pagamento Sutil */}
          <div className="flex items-center gap-4 opacity-40 grayscale hover:grayscale-0 transition-all duration-500">
             <i className="fa-brands fa-cc-visa text-2xl"></i>
             <i className="fa-brands fa-cc-mastercard text-2xl"></i>
             <i className="fa-brands fa-cc-apple-pay text-2xl"></i>
             <i className="fa-solid fa-barcode text-xl"></i>
          </div>

          <Link to="/admin/login" className="flex items-center gap-2 text-[9px] font-black uppercase tracking-[0.2em] text-zinc-300 hover:text-zinc-600 transition-colors group">
            <i className="fa-solid fa-shield-lock group-hover:text-blue-600"></i> Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;