import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

const CustomerLogin: React.FC = () => {
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login, currentUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (currentUser) {
            navigate('/minha-conta');
        }
    }, [currentUser, navigate]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            await login(identifier, password);
            navigate('/minha-conta');
        } catch (err: any) {
            if (err.message === 'USER_NOT_FOUND') {
                setError("Conta não encontrada no ecossistema Iphone Store.");
            } else if (err.message === 'INVALID_CREDENTIALS') {
                setError('Credenciais incorretas. Verifique seus dados.');
            } else {
                setError(err.message || 'Erro de conexão. Tente novamente.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#fbfbfd] dark:bg-gray-950 py-12 px-4">
            <div className="bg-white dark:bg-gray-900 p-10 rounded-[40px] shadow-2xl w-full max-w-md border border-gray-100 dark:border-gray-800 relative overflow-hidden">

                {/* Accent Decor */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>

                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600/10 rounded-2xl mb-4 border border-blue-500/20">
                        <Lock className="text-blue-600" size={28} />
                    </div>
                    <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white">
                        Iphone Store ID<span className="text-blue-600">.</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mt-2">Acesse sua conta privada</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 ml-1 italic">Email ou CPF</label>
                        <input
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-5 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-blue-600 transition-all placeholder:text-gray-400"
                            placeholder="user@iphonestore.com"
                            required
                        />
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2 ml-1">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 italic">Senha de Acesso</label>
                            <Link to="/forgot-password" className="text-[9px] font-black uppercase text-blue-600 hover:underline">
                                Recuperar
                            </Link>
                        </div>
                        <div className="relative">
                            <input
                                type={isPasswordVisible ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-5 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-blue-600 transition-all"
                                placeholder="••••••••"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-blue-600 transition-colors"
                            >
                                {isPasswordVisible ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
                            <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center">
                                {error}
                            </p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase italic py-5 rounded-[20px] transition-all flex items-center justify-center group shadow-lg shadow-blue-600/20 disabled:opacity-50 active:scale-95"
                    >
                        {isLoading ? 'Autenticando...' : 'Entrar na Conta'}
                        {!isLoading && <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />}
                    </button>
                </form>

                <div className="mt-10 pt-8 border-t border-gray-100 dark:border-gray-800 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                        Novo por aqui?{' '}
                        <Link to="/cadastro" className="text-blue-600 hover:text-blue-700 ml-1">
                            Criar Iphone Store ID
                        </Link>
                    </p>
                </div>

                <div className="mt-6 flex items-center justify-center gap-2 opacity-30">
                    <ShieldCheck size={14} className="text-gray-400" />
                    <span className="text-[8px] font-black uppercase tracking-[0.3em] text-gray-400">Security Encrypted</span>
                </div>
            </div>
        </div>
    );
};

export default CustomerLogin;