
import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';
import { CartItem, Product } from '../types';
import { useAuth } from './AuthContext'; // Import useAuth

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, selectedColor: Product['availableColors'][0], quantity?: number) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, quantity: number) => void;
  updateItemColor: (cartId: string, newColor: Product['availableColors'][0]) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  
  const getStorageKey = (userCpf: string | null) => {
    return userCpf ? `cartItems_${userCpf}` : 'cartItems_guest';
  };

  // Efeito para carregar o carrinho quando o usuário muda (login/logout)
  useEffect(() => {
    const storageKey = getStorageKey(currentUser?.cpf || null);
    try {
      const localData = localStorage.getItem(storageKey);
      setCartItems(localData ? JSON.parse(localData) : []);
    } catch (error) {
      console.error(`Could not parse cart items from localStorage key "${storageKey}"`, error);
      setCartItems([]);
    }
  }, [currentUser]);

  // Efeito para salvar o carrinho sempre que ele ou o usuário mudar
  useEffect(() => {
    const storageKey = getStorageKey(currentUser?.cpf || null);
    localStorage.setItem(storageKey, JSON.stringify(cartItems));
  }, [cartItems, currentUser]);

  const addToCart = (product: Product, selectedColor: Product['availableColors'][0], quantityToAdd: number = 1) => {
    const cartId = `${product.id}-${selectedColor.name}`;
    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.cartId === cartId);
      if (existingItem) {
        return prevItems.map(item =>
          item.cartId === cartId
            ? { ...item, quantity: Math.min(item.quantity + quantityToAdd, item.stock) } // Stock limit
            : item
        );
      }
      return [...prevItems, { ...product, quantity: Math.min(quantityToAdd, product.stock), selectedColor, cartId }]; // Stock limit
    });
  };

  const removeFromCart = (cartId: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.cartId !== cartId));
  };

  const updateQuantity = (cartId: string, quantity: number) => {
    setCartItems(prevItems => {
        const itemToUpdate = prevItems.find(item => item.cartId === cartId);
        if (!itemToUpdate) return prevItems;

        if (quantity <= 0) {
            return prevItems.filter(item => item.cartId !== cartId);
        }
        
        const newQuantity = Math.min(quantity, itemToUpdate.stock); // Stock limit added

        return prevItems.map(item =>
            item.cartId === cartId ? { ...item, quantity: newQuantity } : item
        );
    });
  };
  
  const updateItemColor = (cartId: string, newColor: Product['availableColors'][0]) => {
    setCartItems(prevItems => {
        const sourceItem = prevItems.find(item => item.cartId === cartId);
        if (!sourceItem) return prevItems;

        const newCartId = `${sourceItem.id}-${newColor.name}`;
        if (cartId === newCartId) return prevItems;

        // Check if item with new color already exists to merge
        const targetItem = prevItems.find(item => item.cartId === newCartId);

        if (targetItem) {
            // Merge quantities and remove old item
            const combinedQuantity = targetItem.quantity + sourceItem.quantity;
            const newQuantity = Math.min(combinedQuantity, targetItem.stock);
            
            return prevItems
                .filter(item => item.cartId !== cartId) // Remove source item
                .map(item => item.cartId === newCartId ? { ...item, quantity: newQuantity } : item); // Update target
        } else {
            // Just update the color and cartId of the source item
            return prevItems.map(item =>
                item.cartId === cartId ? { ...item, selectedColor: newColor, cartId: newCartId } : item
            );
        }
    });
  };


  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => total + (item.promoPrice || item.price) * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQuantity, updateItemColor, clearCart, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
