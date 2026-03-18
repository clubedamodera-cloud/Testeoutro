import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cpfMask } from '../utils/masks';
import { validateCPF } from '../utils/formValidators';
import { Eye, EyeOff, UserPlus, ArrowRight, ShieldCheck } from 'lucide-react';

const CustomerRegistration: React.FC = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        cpf: '',
        dob: '',
        password: '',
        confirmPassword: '',
    });
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let { name, value } = e.target;
        if (name === 'cpf') value = cpfMask(value);
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRegistration = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (formData.password !== formData.confirmPassword) {
            setError('As senhas não coincidem.');
            return;
        }

        if (!validateCPF(formData.cpf)) {
            setError('CPF inválido ou inexistente.');
            return;
        }

        setIsLoading(true);
        try {
            await register({
                name: formData.name,
                email: formData.email,
                cpf: formData.cpf.replace(/\D/g, ''),
                dob: formData.dob,
                password: formData.password
            });
            setSuccess('Conta criada! Bem-vindo à Iphone Store.');
            setTimeout(() => navigate('/minha-conta'), 2000);
        } catch (err: any) {
            setError(err.message || 'Erro ao processar registro.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#fbfbfd] dark:bg-gray-950 py-16 px-4">
            <div className="bg-white dark:bg-gray-900 p-10 rounded-[40px] shadow-2xl w-full max-w-lg border border-gray-100 dark:border-gray-800 relative">
                
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600/10 rounded-2xl mb-4 border border-blue-500/20">
                        <UserPlus className="text-blue-600" size={28} />
                    </div>
                    <h1 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white">
                        Create Iphone Store ID<span className="text-blue-600">.</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mt-2">Junte-se à nova era tech</p>
                </div>

                <form onSubmit={handleRegistration} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 italic">Nome Completo</label>
                            <input name="name" type="text" value={formData.name} onChange={handleChange} required className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-5 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-blue-600" placeholder="Ex: Iphone Store" />
                        </div>
                        
                        <div className="md:col-span-2">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 italic">Email</label>
                            <input name="email" type="email" value={formData.email} onChange={handleChange} required className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-5 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-blue-600" placeholder="contato@iphonestore.com" />
                        </div>

                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 italic">CPF</label>
                            <input name="cpf" type="text" value={formData.cpf} onChange={handleChange} required className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-5 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-blue-600" placeholder="000.000.000-00" />
                        </div>

                        <div>
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 italic">Nascimento</label>
                            <input name="dob" type="date" value={formData.dob} onChange={handleChange} required className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-5 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-blue-600 text-sm" />
                        </div>

                        <div className="relative">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 italic">Senha</label>
                            <input name="password" type={isPasswordVisible ? 'text' : 'password'} value={formData.password} onChange={handleChange} required className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-5 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-blue-600" placeholder="••••••••" />
                            <button type="button" onClick={() => setIsPasswordVisible(!isPasswordVisible)} className="absolute right-4 top-[42px] text-gray-400"><Eye size={18} /></button>
                        </div>

                        <div className="relative">
                            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 italic">Confirmar</label>
                            <input name="confirmPassword" type={isConfirmPasswordVisible ? 'text' : 'password'} value={formData.confirmPassword} onChange={handleChange} required className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-2xl py-4 px-5 text-gray-900 dark:text-white font-bold focus:ring-2 focus:ring-blue-600" placeholder="••••••••" />
                            <button type="button" onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)} className="absolute right-4 top-[42px] text-gray-400"><Eye size={18} /></button>
                        </div>
                    </div>

                    {error && <p className="text-red-500 text-[10px] font-black uppercase text-center bg-red-500/10 p-3 rounded-xl">{error}</p>}
                    {success && <p className="text-green-500 text-[10px] font-black uppercase text-center bg-green-500/10 p-3 rounded-xl">{success}</p>}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black uppercase italic py-5 rounded-[20px] transition-all flex items-center justify-center group shadow-lg shadow-blue-600/20 active:scale-95 disabled:bg-gray-400 mt-6"
                    >
                        {isLoading ? 'Criando Conta...' : 'Finalizar Cadastro'} 
                        {!isLoading && <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />}
                    </button>
                </form>

                <p className="text-center text-[10px] font-black uppercase tracking-widest text-gray-400 mt-10">
                    Já possui um Iphone Store ID?{' '}
                    <Link to="/area-do-cliente" className="text-blue-600 hover:underline ml-1">Entrar Agora</Link>
                </p>
            </div>
        </div>
    );
};

export default CustomerRegistration;