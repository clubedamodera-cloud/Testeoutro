import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Eye, EyeOff, Save, KeyRound, Loader2, User, Mail, ShieldCheck } from 'lucide-react';

const MyData: React.FC = () => {
    const { currentUser, updateUserData, changePassword } = useAuth();
    const [formData, setFormData] = useState({ name: '', email: '' });
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    
    const [visibility, setVisibility] = useState({ current: false, new: false, confirm: false });
    const [dataFeedback, setDataFeedback] = useState({ type: '', message: '' });
    const [passwordFeedback, setPasswordFeedback] = useState({ type: '', message: '' });
    
    const [isDataLoading, setIsDataLoading] = useState(false);
    const [isPasswordLoading, setIsPasswordLoading] = useState(false);

    useEffect(() => {
        if (currentUser) {
            setFormData({ name: currentUser.name, email: currentUser.email });
        }
    }, [currentUser]);

    const handleUpdateData = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser) return;

        setIsDataLoading(true);
        setDataFeedback({ type: '', message: '' });

        try {
            await updateUserData(currentUser.id, formData);
            setDataFeedback({ type: 'success', message: 'Dados atualizados com sucesso!' });
        } catch (err: any) {
            setDataFeedback({ type: 'error', message: err.message });
        } finally {
            setIsDataLoading(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!currentUser) return;

        if (passwordData.newPassword.length < 8 || !/[A-Z]/.test(passwordData.newPassword)) {
            setPasswordFeedback({ type: 'error', message: 'Mínimo 8 caracteres e uma letra maiúscula.' });
            return;
        }
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setPasswordFeedback({ type: 'error', message: 'As senhas não coincidem.' });
            return;
        }

        setIsPasswordLoading(true);
        setPasswordFeedback({ type: '', message: '' });
        
        try {
            await changePassword(currentUser.id, passwordData.currentPassword, passwordData.newPassword);
            setPasswordFeedback({ type: 'success', message: 'Senha alterada com sucesso!' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err: any) {
            setPasswordFeedback({ type: 'error', message: err.message });
        } finally {
            setIsPasswordLoading(false);
        }
    };

    const inputClasses = "mt-1 block w-full px-4 py-3 rounded-2xl border bg-white dark:bg-gray-800 dark:border-white/10 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm font-bold placeholder:text-gray-400";

    if (!currentUser) return null;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Seção: Dados Pessoais */}
            <section className="bg-white dark:bg-gray-900/40 p-6 md:p-8 rounded-[40px] border border-gray-100 dark:border-white/5 shadow-xl">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
                        <User size={24} />
                    </div>
                    <h2 className="text-xl font-black uppercase italic tracking-tighter">Dados do Perfil</h2>
                </div>

                <form onSubmit={handleUpdateData} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <label className="text-[10px] font-black uppercase italic text-gray-400 ml-2 mb-1 block">Nome Completo</label>
                        <input 
                            type="text" 
                            name="name" 
                            value={formData.name} 
                            onChange={(e) => setFormData({...formData, name: e.target.value})} 
                            className={inputClasses} 
                        />
                    </div>
                    
                    <div>
                        <label className="text-[10px] font-black uppercase italic text-gray-400 ml-2 mb-1 block">E-mail</label>
                        <input 
                            type="email" 
                            name="email" 
                            value={formData.email} 
                            onChange={(e) => setFormData({...formData, email: e.target.value})} 
                            className={inputClasses} 
                        />
                    </div>

                    <div>
                        <label className="text-[10px] font-black uppercase italic text-gray-400 ml-2 mb-1 block">CPF (Identificador)</label>
                        <input 
                            type="text" 
                            value={currentUser.cpf} 
                            disabled 
                            className={inputClasses + " opacity-50 cursor-not-allowed bg-gray-50 dark:bg-gray-900"} 
                        />
                    </div>

                    <div className="md:col-span-2 flex flex-col md:flex-row items-center justify-between gap-4 mt-2">
                        {dataFeedback.message && (
                            <span className={`text-[10px] font-black uppercase italic ${dataFeedback.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                                {dataFeedback.message}
                            </span>
                        )}
                        <button 
                            type="submit" 
                            disabled={isDataLoading} 
                            className="w-full md:w-auto ml-auto bg-gray-900 dark:bg-white dark:text-black text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase italic hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg"
                        >
                            {isDataLoading ? <Loader2 size={14} className="animate-spin" /> : <><Save size={14} /> Salvar Dados</>}
                        </button>
                    </div>
                </form>
            </section>

            {/* Seção: Segurança */}
            <section className="bg-white dark:bg-gray-900/40 p-6 md:p-8 rounded-[40px] border border-gray-100 dark:border-white/5 shadow-xl">
                <div className="flex items-center gap-3 mb-8">
                    <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500">
                        <KeyRound size={24} />
                    </div>
                    <h2 className="text-xl font-black uppercase italic tracking-tighter">Segurança e Senha</h2>
                </div>

                <form onSubmit={handleChangePassword} className="space-y-6">
                    <div className="relative">
                        <label className="text-[10px] font-black uppercase italic text-gray-400 ml-2 mb-1 block">Senha Atual</label>
                        <input 
                            type={visibility.current ? 'text' : 'password'} 
                            name="currentPassword" 
                            value={passwordData.currentPassword} 
                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})} 
                            required 
                            className={inputClasses} 
                        />
                        <button 
                            type="button" 
                            onClick={() => setVisibility({...visibility, current: !visibility.current})} 
                            className="absolute right-4 bottom-3.5 text-gray-400 hover:text-blue-500 transition-colors"
                        >
                            {visibility.current ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="relative">
                            <label className="text-[10px] font-black uppercase italic text-gray-400 ml-2 mb-1 block">Nova Senha</label>
                            <input 
                                type={visibility.new ? 'text' : 'password'} 
                                name="newPassword" 
                                value={passwordData.newPassword} 
                                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})} 
                                required 
                                className={inputClasses} 
                            />
                            <button 
                                type="button" 
                                onClick={() => setVisibility({...visibility, new: !visibility.new})} 
                                className="absolute right-4 bottom-3.5 text-gray-400"
                            >
                                {visibility.new ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <div className="relative">
                            <label className="text-[10px] font-black uppercase italic text-gray-400 ml-2 mb-1 block">Confirmar Nova Senha</label>
                            <input 
                                type={visibility.confirm ? 'text' : 'password'} 
                                name="confirmPassword" 
                                value={passwordData.confirmPassword} 
                                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})} 
                                required 
                                className={inputClasses} 
                            />
                            <button 
                                type="button" 
                                onClick={() => setVisibility({...visibility, confirm: !visibility.confirm})} 
                                className="absolute right-4 bottom-3.5 text-gray-400"
                            >
                                {visibility.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-4">
                        {passwordFeedback.message && (
                            <span className={`text-[10px] font-black uppercase italic ${passwordFeedback.type === 'success' ? 'text-green-500' : 'text-red-500'}`}>
                                {passwordFeedback.message}
                            </span>
                        )}
                        <button 
                            type="submit" 
                            disabled={isPasswordLoading} 
                            className="w-full md:w-auto ml-auto bg-blue-600 text-white px-8 py-4 rounded-2xl text-[10px] font-black uppercase italic hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                        >
                            {isPasswordLoading ? <Loader2 size={14} className="animate-spin" /> : 'Atualizar Senha'}
                        </button>
                    </div>
                </form>
            </section>
        </div>
    );
};

export default MyData;