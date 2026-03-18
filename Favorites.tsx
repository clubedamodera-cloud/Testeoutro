
import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';

const Favorites: React.FC = () => {
    const { favoriteItems: favoriteLinks } = useFavorites();
    const { products } = useStore();

    const favoriteProducts = useMemo(() => {
        return favoriteLinks.map(favLink => products.find(p => p.id === favLink.id)).filter(Boolean);
    }, [favoriteLinks, products]);


    return (
        <div className="container mx-auto px-4 py-12">
            <h1 className="text-4xl font-bold text-center text-gray-800 dark:text-gray-200 mb-8">Meus Favoritos</h1>
            {favoriteProducts.length === 0 ? (
                <div className="text-center">
                    <p className="text-gray-600 dark:text-gray-400 text-xl mb-6">Você ainda não favoritou nenhum produto.</p>
                    <Link to="/catalogo" className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-blue-700 transition-colors">
                        Ver Catálogo
                    </Link>
                </div>
            ) : (
                 <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-8">
                    {favoriteProducts.map(product => (
                       product && <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default Favorites;
