import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useAuth } from '../context/AuthContext';

const Header: React.FC = () => {
  const { cartCount } = useCart();
  const { favoritesCount } = useFavorites();
  
  // Tipagem 'as any' para evitar as ondas vermelhas do TypeScript no Header
  const auth = useAuth() as any; 
  const user = auth?.user;
  const logout = auth?.logout;
  const isAuthenticated = !!user;

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMenuOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'unset';
  }, [isMenuOpen]);

  const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
    `text-[10px] uppercase tracking-[0.2em] font-black transition-all duration-300 ${
      isActive ? 'text-blue-600' : 'text-zinc-500 hover:text-black'
    }`;

  return (
    <>
      <header className={`fixed top-0 w-full z-[100] transition-all duration-500 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm py-2' : 'bg-white py-4'
      }`}>
        <nav className="container mx-auto px-6 flex justify-between items-center">
          
          {/* LOGO */}
          <Link to="/" className="flex items-center gap-2 z-[110]">
            <div className="w-8 h-8 bg-black rounded flex items-center justify-center transition-transform hover:rotate-12">
              <i className="fa-brands fa-apple text-white text-xl"></i>
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-black uppercase text-black">Iphone</span>
              <span className="text-[9px] font-bold text-blue-600 uppercase">Store</span>
            </div>
          </Link>
          
          {/* LINKS DESKTOP */}
          <div className="hidden md:flex items-center gap-10">
            <NavLink to="/" className={navLinkClasses}>Início</NavLink>
            <NavLink to="/catalogo" className={navLinkClasses}>Catálogo</NavLink>
            <NavLink to="/sobre-nos" className={navLinkClasses}>Sobre Nós</NavLink>
            <NavLink to="/contato" className={navLinkClasses}>Contato</NavLink>
          </div>
          
          {/* ICONES DE AÇÃO */}
          <div className="flex items-center gap-2 md:gap-4 z-[110]">
            
            {/* LOGIN / ÁREA DO CLIENTE */}
            <div className="hidden md:block">
              {isAuthenticated ? (
                <Link to="/minha-conta" className="flex items-center gap-2 group border-r border-zinc-100 pr-4">
                  <div className="text-right">
                    <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-tighter">Bem-vindo</p>
                    <p className="text-[11px] font-black text-black">{user?.name?.split(' ')[0]}</p>
                  </div>
                  <i className="fa-solid fa-circle-user text-2xl text-zinc-800 group-hover:text-blue-600 transition-colors"></i>
                </Link>
              ) : (
                <Link to="/area-do-cliente" className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.15em] text-zinc-400 hover:text-black transition-colors border-r border-zinc-100 pr-4">
                  <i className="fa-regular fa-user text-lg"></i>
                  <span>Entrar</span>
                </Link>
              )}
            </div>

            {/* FAVORITOS */}
            <Link to="/favoritos" className="relative p-2 text-zinc-400 hover:text-black">
              <i className="fa-regular fa-heart text-xl"></i>
              {favoritesCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-blue-600 text-white text-[8px] font-black rounded-full flex items-center justify-center">
                  {favoritesCount}
                </span>
              )}
            </Link>

            {/* CARRINHO - MAIOR NO PC */}
            <Link to="/carrinho" className="bg-zinc-900 text-white flex items-center gap-3 px-4 md:px-7 py-2.5 md:py-3 rounded-full hover:bg-blue-700 transition-all shadow-xl group">
              <i className="fa-solid fa-cart-shopping text-xs md:text-sm"></i>
              <span className="text-[11px] font-black uppercase tracking-[0.2em] hidden md:inline">Carrinho</span>
              {cartCount > 0 && (
                <span className="bg-blue-600 md:bg-white text-white md:text-black text-[10px] font-black rounded-full md:rounded-md w-5 h-5 md:w-auto md:h-auto md:px-2 md:py-0.5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <button className="md:hidden text-black p-1" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              <i className={`fa-solid ${isMenuOpen ? 'fa-xmark' : 'fa-bars-staggered'} text-xl`}></i>
            </button>
          </div>
        </nav>
      </header>

      {/* MENU MOBILE OVERLAY */}
      <div className={`fixed inset-0 bg-white z-[90] flex flex-col transition-all duration-500 md:hidden ${
        isMenuOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-5'
      }`}>
        <div className="flex flex-col pt-24 px-8 h-full">
          
          <div className="mb-8 p-5 bg-zinc-50 rounded-[1.5rem] border border-zinc-100 shadow-sm">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-black rounded-full flex items-center justify-center text-white">
                    <i className="fa-solid fa-user"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase leading-none mb-1">Olá, {user?.name?.split(' ')[0]}</p>
                    <Link to="/minha-conta" onClick={() => setIsMenuOpen(false)} className="text-base font-black text-black uppercase">Área do Cliente</Link>
                  </div>
                </div>
                <i className="fa-solid fa-chevron-right text-zinc-300"></i>
              </div>
            ) : (
              <Link to="/area-do-cliente" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-between group">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 bg-zinc-200 rounded-full flex items-center justify-center text-zinc-500">
                    <i className="fa-solid fa-user"></i>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-zinc-400 uppercase leading-none mb-1">Sua conta</p>
                    <p className="text-base font-black text-black uppercase">Fazer Login</p>
                  </div>
                </div>
                <i className="fa-solid fa-arrow-right text-zinc-300 group-hover:translate-x-1 transition-transform"></i>
              </Link>
            )}
          </div>

          <nav className="flex flex-col gap-4">
            <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-2xl font-black tracking-tighter uppercase text-black py-2 border-b border-zinc-50 flex justify-between items-center">Início <i className="fa-solid fa-chevron-right text-[10px] text-zinc-200"></i></Link>
            <Link to="/catalogo" onClick={() => setIsMenuOpen(false)} className="text-2xl font-black tracking-tighter uppercase text-black py-2 border-b border-zinc-50 flex justify-between items-center">Catálogo <i className="fa-solid fa-chevron-right text-[10px] text-zinc-200"></i></Link>
            <Link to="/sobre-nos" onClick={() => setIsMenuOpen(false)} className="text-2xl font-black tracking-tighter uppercase text-black py-2 border-b border-zinc-50 flex justify-between items-center">Sobre Nós <i className="fa-solid fa-chevron-right text-[10px] text-zinc-200"></i></Link>
            <Link to="/contato" onClick={() => setIsMenuOpen(false)} className="text-2xl font-black tracking-tighter uppercase text-black py-2 flex justify-between items-center">Contato <i className="fa-solid fa-chevron-right text-[10px] text-zinc-200"></i></Link>
          </nav>
          
          {isAuthenticated && (
            <button onClick={() => { logout(); setIsMenuOpen(false); }} className="mt-8 text-red-500 font-bold uppercase text-[10px] tracking-widest flex items-center">
              <i className="fa-solid fa-power-off mr-2"></i> Encerrar Sessão
            </button>
          )}

          <div className="mt-auto mb-10 flex justify-between items-center border-t border-zinc-100 pt-8">
              <div>
                <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-1">Suporte Elite</p>
                <p className="text-sm font-black text-black">(11) 99999-8888</p>
              </div>
              <div className="flex gap-4">
                <i className="fa-brands fa-instagram text-xl text-zinc-400"></i>
                <i className="fa-brands fa-whatsapp text-xl text-zinc-400"></i>
              </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;