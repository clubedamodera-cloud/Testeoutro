
import React from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const pathTranslations: { [key: string]: string } = {
    'catalogo': 'Catálogo',
    'produto': 'Catálogo',
    'carrinho': 'Carrinho',
    'sobre-nos': 'Sobre Nós',
    'contato': 'Contato',
    'favoritos': 'Favoritos',
    'area-do-cliente': 'Área do Cliente',
    'minha-conta': 'Minha Conta',
    'meus-pedidos': 'Meus Pedidos',
    'meus-dados': 'Meus Dados',
    'vencimentos': 'Vencimentos',
    'politica-de-privacidade': 'Política de Privacidade',
    'termos-de-servico': 'Termos de Serviço',
    'politica-de-trocas': 'Política de Trocas',
    'forgot-password': 'Recuperar Senha',
    'cadastro': 'Cadastro',
    'checkout': 'Checkout',
    'pagamento': 'Pagamento',
    'confirmacao-pedido': 'Confirmação',
};

const Breadcrumbs: React.FC = () => {
    const location = useLocation();
    const { products } = useStore();
    const { id: productId } = useParams<{ id: string }>();
    const pathnames = location.pathname.split('/').filter((x) => x);

    if (location.pathname === '/' || pathnames[0] === 'admin') {
        return null;
    }

    const productName = productId ? products.find(p => p.id === productId)?.name : null;

    return (
        <div className="bg-gray-100 border-b border-gray-200 dark:bg-gray-800 dark:border-gray-700">
            <nav className="container mx-auto px-4 py-3 text-sm" aria-label="Breadcrumb">
                <ol className="list-none p-0 inline-flex items-center text-gray-600 dark:text-gray-400 flex-wrap">
                    <li className="flex items-center">
                        <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400">Início</Link>
                    </li>
                    {pathnames.map((value, index) => {
                        const isLast = index === pathnames.length - 1;
                        let displayValue = pathTranslations[value] || value;
                        let linkTo = `/${pathnames.slice(0, index + 1).join('/')}`;
                        
                        // Special handling for product pages
                        if (value === productId) {
                            if (productName) {
                                return (
                                    <li key={linkTo} className="flex items-center">
                                        <span className="mx-2">/</span>
                                        <span className="font-medium text-gray-800 dark:text-gray-200 truncate" style={{maxWidth: '200px'}}>{productName}</span>
                                    </li>
                                );
                            }
                            return null;
                        }
                        
                        if (value === 'produto') {
                            linkTo = '/catalogo';
                        }
                        
                        return (
                            <li key={linkTo} className="flex items-center">
                                <span className="mx-2">/</span>
                                {isLast ? (
                                    <span className="font-medium text-gray-800 dark:text-gray-200">{displayValue}</span>
                                ) : (
                                    <Link to={linkTo} className="hover:text-blue-600 dark:hover:text-blue-400">{displayValue}</Link>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </nav>
        </div>
    );
};
export default Breadcrumbs;
