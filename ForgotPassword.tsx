
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { cpfMask } from '../utils/masks';

const EyeIcon = ({ visible }: { visible: boolean }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        {visible ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a10.52 10.52 0 013.07-5.425L2.457 5.05A12.016 12.016 0 00.999 12c1.32 4.542 5.34 8 11.001 8 1.55 0 3.044-.32 4.433-.894l-2.558-2.281zM15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        )}
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7A10.477 10.477 0 014.51 14.87l-2.052-2.87zM5.05 2.457L2.457 5.05m16.486 16.486L5.05 2.457" />
    </svg>
);

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1 for verification, 2 for reset
    const [cpf, setCpf] = useState('');
    const [dob, setDob] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { resetPassword, users } = useAuth(); // Assuming users are exposed for verification
    const navigate = useNavigate();

    const handleVerification = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // In AuthContext, this check is part of resetPassword. We simulate it here.
            const cleanCpf = cpf.replace(/\D/g, '');
            const userExists = users.find(u => u.cpf === cleanCpf && u.dob === dob);

            if (userExists) {
                setStep(2);
            } else {
                setError('CPF e/ou data de nascimento incorretos.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (password.length < 8 || !/[A-Z]/.test(password)) {
            setError('A senha deve ter pelo menos 8 caracteres e uma letra maiúscula.');
            return;
        }

        if (password !== confirmPassword) {
            setError('As senhas não coincidem.');
            return;
        }

        setIsLoading(true);
        try {
            await resetPassword(cpf, dob, password);
            setSuccess('Senha alterada com sucesso! Você será redirecionado para o login.');
            setTimeout(() => {
                navigate('/area-do-cliente');
            }, 3000);
        } catch (err: any) {
            setError(err.message || 'Ocorreu um erro ao alterar a senha.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900/50 py-12 px-4">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Recuperar Senha</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        {step === 1 ? 'Primeiro, confirme sua identidade.' : 'Agora, defina sua nova senha.'}
                    </p>
                </div>

                {step === 1 && (
                    <form onSubmit={handleVerification} className="space-y-4">
                        <div>
                            <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2" htmlFor="cpf">CPF</label>
                            <input id="cpf" type="text" value={cpf} onChange={(e) => setCpf(cpfMask(e.target.value))} required className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="000.000.000-00" />
                        </div>
                        <div>
                            <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2" htmlFor="dob">Data de Nascimento</label>
                            <input id="dob" type="date" value={dob} onChange={(e) => setDob(e.target.value)} required className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>
                        {error && <p className="text-red-500 text-xs italic text-center">{error}</p>}
                        <div className="pt-2">
                            <button type="submit" disabled={isLoading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline w-full transition-colors disabled:bg-gray-400">
                                {isLoading ? 'Verificando...' : 'Verificar'}
                            </button>
                        </div>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleReset} className="space-y-4">
                        <div>
                            <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2" htmlFor="password">Nova Senha</label>
                            <div className="relative">
                                <input id="password" type={isPasswordVisible ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Mín. 8 caracteres, 1 maiúscula" />
                                <button type="button" onClick={() => setIsPasswordVisible(!isPasswordVisible)} className="absolute inset-y-0 right-0 pr-3 flex items-center"><EyeIcon visible={isPasswordVisible} /></button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-gray-700 dark:text-gray-300 text-sm font-bold mb-2" htmlFor="confirmPassword">Confirmar Nova Senha</label>
                            <div className="relative">
                                <input id="confirmPassword" type={isConfirmPasswordVisible ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 bg-white dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Repita a nova senha" />
                                <button type="button" onClick={() => setIsConfirmPasswordVisible(!isConfirmPasswordVisible)} className="absolute inset-y-0 right-0 pr-3 flex items-center"><EyeIcon visible={isConfirmPasswordVisible} /></button>
                            </div>
                        </div>
                        {error && <p className="text-red-500 text-xs italic text-center">{error}</p>}
                        {success && <p className="text-green-500 text-xs italic text-center">{success}</p>}
                        <div className="pt-2">
                            <button type="submit" disabled={isLoading || !!success} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline w-full transition-colors disabled:bg-gray-400">
                                {isLoading ? 'Alterando...' : 'Alterar Senha'}
                            </button>
                        </div>
                    </form>
                )}

                <p className="text-center text-gray-500 dark:text-gray-400 text-sm mt-6">
                    Lembrou a senha?{' '}
                    <Link to="/area-do-cliente" className="font-bold text-blue-500 hover:text-blue-800">
                        Voltar para o Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default ForgotPassword;
