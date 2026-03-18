

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
// FIX: Import `useTheme` hook instead of `ThemeContext` and remove `useContext`.
import { useTheme } from '../context/ThemeContext'; // Importar para usar o tema

const AdminLogin: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { staff } = useStore();
    // FIX: Use the `useTheme` hook to get the current theme.
    const { theme } = useTheme();

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        const staffMember = staff.find(s => s.email === email && s.password === password);

        if (staffMember) {
            localStorage.setItem('isAdminAuthenticated', 'true');
            localStorage.setItem('adminUser', JSON.stringify({ email: staffMember.email, role: staffMember.role }));
            navigate('/admin/dashboard');
        } else {
            setError('Email ou senha incorretos.');
        }
    };

    return (
        // FIX: Use the theme variable from the hook.
        <div className={`min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 ${theme}`}>
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-2xl w-full max-w-sm">
                <div className="flex justify-center mb-6">
                    <img 
                      src="https://i.imgur.com/Vj1NjvU.png" 
                      alt="Logo" 
                      className="w-12 h-12"
                      style={{ filter: 'invert(35%) sepia(93%) saturate(3015%) hue-rotate(209deg) brightness(94%) contrast(91%)' }}
                    />
                </div>
                <h2 className="text-2xl font-bold text-center text-gray-800 dark:text-gray-200 mb-1">Painel Administrativo</h2>
                <p className="text-center text-gray-500 dark:text-gray-400 mb-6">Acesse para gerenciar a loja.</p>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2" htmlFor="email">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="admin@admin.com"
                            required
                        />
                    </div>
                     <div>
                        <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2" htmlFor="password">
                            Senha
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 mb-3 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="******************"
                             required
                        />
                    </div>
                    {error && <p className="text-red-500 text-xs italic text-center">{error}</p>}
                    <button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors"
                    >
                        Entrar
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;