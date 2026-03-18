
import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import { Product } from '../types';
import { useAuth } from './AuthContext'; // Import useAuth

interface FavoritesContextType {
  favoriteItems: Product[];
  addToFavorites: (product: Product) => void;
  removeFromFavorites: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  favoritesCount: number;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [favoriteItems, setFavoriteItems] = useState<Product[]>([]);

  const getStorageKey = (userCpf: string | null) => {
    return userCpf ? `favoriteItems_${userCpf}` : 'favoriteItems_guest';
  };

  // Efeito para carregar os favoritos quando o usuário muda (login/logout)
  useEffect(() => {
    const storageKey = getStorageKey(currentUser?.cpf || null);
    try {
      const localData = localStorage.getItem(storageKey);
      setFavoriteItems(localData ? JSON.parse(localData) : []);
    } catch (error) {
      console.error(`Could not parse favorite items from localStorage key "${storageKey}"`, error);
      setFavoriteItems([]);
    }
  }, [currentUser]);

  // Efeito para salvar os favoritos sempre que eles ou o usuário mudar
  useEffect(() => {
    const storageKey = getStorageKey(currentUser?.cpf || null);
    localStorage.setItem(storageKey, JSON.stringify(favoriteItems));
  }, [favoriteItems, currentUser]);

  const addToFavorites = (product: Product) => {
    setFavoriteItems(prevItems => {
        if (!prevItems.some(item => item.id === product.id)) {
            return [...prevItems, product];
        }
        return prevItems;
    });
  };

  const removeFromFavorites = (productId: string) => {
    setFavoriteItems(prevItems => prevItems.filter(item => item.id !== productId));
  };

  const isFavorite = (productId: string) => {
    return favoriteItems.some(item => item.id === productId);
  };

  const favoritesCount = favoriteItems.length;

  return (
    <FavoritesContext.Provider value={{ favoriteItems, addToFavorites, removeFromFavorites, isFavorite, favoritesCount }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
