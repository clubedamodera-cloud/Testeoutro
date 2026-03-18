import React, { createContext, useState, useEffect, ReactNode, useContext } from 'react';

type Theme = 'light'; // Removemos o 'dark' das opções

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Forçamos o estado inicial para sempre ser 'light'
  const [theme] = useState<Theme>('light');

  useEffect(() => {
    const root = window.document.documentElement;
    // Removemos qualquer vestígio da classe dark e forçamos o estilo light
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
    localStorage.setItem('theme', 'light');
  }, []);

  // Função vazia para não quebrar botões que existam no site
  const toggleTheme = () => {
    console.log("Modo escuro desativado permanentemente.");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};