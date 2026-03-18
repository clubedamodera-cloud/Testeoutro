
import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';

interface CheckoutData {
    name: string;
    email: string;
    cpf: string;
    phone: string;
    zip: string;
    address: string;
    city: string;
    state: string;
    paymentMethod: 'card' | 'pix' | 'boleto';
    // Boleto Details
    boletoPaymentType: 'avista' | 'parcelado';
    installments: number;
    // Card Details
    cardNumber: string;
    cardName: string;
    cardExpiry: string;
    cardCvv: string;
}

interface CheckoutContextType {
  checkoutData: CheckoutData;
  setCheckoutData: React.Dispatch<React.SetStateAction<CheckoutData>>;
}

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined);

const initialState: CheckoutData = {
    name: '',
    email: '',
    cpf: '',
    phone: '',
    zip: '',
    address: '',
    city: '',
    state: '',
    paymentMethod: 'card',
    boletoPaymentType: 'avista',
    installments: 1,
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvv: '',
};

export const CheckoutProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [checkoutData, setCheckoutData] = useState<CheckoutData>(() => {
    try {
      const localData = sessionStorage.getItem('checkoutData');
      return localData ? JSON.parse(localData) : initialState;
    } catch (error) {
      console.error("Could not parse checkout data from sessionStorage", error);
      return initialState;
    }
  });

  useEffect(() => {
    sessionStorage.setItem('checkoutData', JSON.stringify(checkoutData));
  }, [checkoutData]);

  return (
    <CheckoutContext.Provider value={{ checkoutData, setCheckoutData }}>
      {children}
    </CheckoutContext.Provider>
  );
};

export const useCheckout = () => {
  const context = useContext(CheckoutContext);
  if (context === undefined) {
    throw new Error('useCheckout must be used within a CheckoutProvider');
  }
  return context;
};