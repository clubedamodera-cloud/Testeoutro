import React, { useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db';
import { useLiveQuery } from 'dexie-react-hooks';

interface Order {
    status: string;
    user?: {
        cpf?: string;
    };
    [key: string]: any;
}

const AccountLayout: React.FC = () => {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // 1. Redirecionamento automático para "meus-dados" se estiver na raiz da conta
    useEffect(() => {
        if (location.pathname === '/minha-conta' || location.pathname === '/minha-conta/') {
            navigate('/minha-conta/meus-dados', { replace: true });
        }
    }, [location, navigate]);

    // 2. Busca reativa de pedidos aprovados para liberar o menu de Rastreio
    const hasApprovedOrder = useLiveQuery(async () => {
        if (!currentUser?.cpf) return false;
        
        try {
            const userCpf = currentUser.cpf.replace(/\D/g, '');
            const allOrders = await db.orders.toArray() as Order[];
            
            // Verifica se existe algum pedido com status "Aprovado" ou "Enviado" para este CPF
            return allOrders.some(order => {
                const orderCpf = order.user?.cpf?.replace(/\D/g, '') || '';
                return orderCpf === userCpf && (order.status === 'Aprovado' || order.status === 'Enviado');
            });
        } catch (error) {
            console.error("Erro ao verificar pedidos aprovados:", error);
            return false;
        }
    }, [currentUser]);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
        `block w-full text-left px-4 py-3 rounded-xl text-sm font-black uppercase italic transition-all ${
        isActive
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20 translate-x-1'
            : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5'
        }`;

    if (!currentUser) return null;

    return (
        <div className="container mx-auto px-4 py-12 min-h-screen">
            {/* Header da Conta */}
            <div className="text-center mb-12">
                <h1 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white">
                    Minha Conta
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-xs font-bold uppercase tracking-widest mt-2">
                    Olá, <span className="text-blue-500">{currentUser.name?.split(' ')[0]}</span>! Bem-vindo(a) de volta.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {/* Sidebar Menu */}
                <aside className="md:col-span-1">
                    <div className="bg-white dark:bg-gray-900/50 p-4 rounded-[32px] border border-gray-100 dark:border-white/5 shadow-sm sticky top-24">
                        <nav className="space-y-2">
                            <NavLink to="/minha-conta/meus-dados" className={navLinkClasses}>
                                Meus Dados
                            </NavLink>

                            <NavLink to="/minha-conta/meus-pedidos" className={navLinkClasses}>
                                Meus Pedidos
                            </NavLink>

                            <NavLink to="/minha-conta/vencimentos" className={navLinkClasses}>
                                Vencimentos
                            </NavLink>

                            {/* Menu de Rastreio condicional */}
                            {hasApprovedOrder && (
                                <NavLink to="/minha-conta/rastreio" className={navLinkClasses}>
                                    📦 Rastreio
                                </NavLink>
                            )}

                            <button
                                onClick={handleLogout}
                                className="block w-full text-left px-4 py-3 rounded-xl text-sm font-black uppercase italic text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors mt-6 border border-transparent hover:border-red-500/20"
                            >
                                Sair
                            </button>
                        </nav>
                    </div>
                </aside>

                {/* Área de Conteúdo (Onde as sub-rotas aparecem) */}
                <main className="md:col-span-3">
                    <div className="bg-transparent min-h-[400px]">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default AccountLayout;