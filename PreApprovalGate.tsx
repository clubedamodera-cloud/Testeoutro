import React, { useState } from 'react';

// Corrigindo a falta da Interface na linha 3
interface PreApprovalGateProps {
    onApproved: (name: string, limit: number, cpf: string) => void;
    onClose?: () => void;
}

const PreApprovalGate: React.FC<PreApprovalGateProps> = ({ onApproved, onClose }) => {
    const [step, setStep] = useState<'input' | 'loading' | 'success'>('input');
    const [nome, setNome] = useState('');
    const [cpf, setCpf] = useState('');
    const [error, setError] = useState('');
    const [generatedLimit, setGeneratedLimit] = useState(0);

    // MANTIDA SUA LÓGICA ORIGINAL DE VALIDAÇÃO
    const validarCPF = (cpf: string) => {
        cpf = cpf.replace(/[^\d]+/g, '');
        if (cpf.length !== 11 || !!cpf.match(/(\d)\1{10}/)) return false;
        let add = 0;
        for (let i = 0; i < 9; i++) add += parseInt(cpf.charAt(i)) * (10 - i);
        let rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(9))) return false;
        add = 0;
        for (let i = 0; i < 10; i++) add += parseInt(cpf.charAt(i)) * (11 - i);
        rev = 11 - (add % 11);
        if (rev === 10 || rev === 11) rev = 0;
        if (rev !== parseInt(cpf.charAt(10))) return false;
        return true;
    };

    // MANTIDA SUA LÓGICA DE MASCARA (Linha 83 corrigida aqui)
    const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length <= 11) {
            value = value.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
            setCpf(value);
        }
        setError('');
    };

    const handleCheck = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validarCPF(cpf)) {
            setError('CPF inválido ou inexistente. Verifique os dados.');
            return;
        }

        setStep('loading');

        // MANTIDA SUA LÓGICA DE CÁLCULO DE LIMITE
        const nums = cpf.replace(/\D/g, '');
        const seed = parseInt(nums.substring(0, 5)) + parseInt(nums.substring(5, 10));
        const finalLimit = 4200 + (seed % 8301);

        setGeneratedLimit(finalLimit);

        setTimeout(() => {
            setStep('success');
            localStorage.setItem('cliente_limite', finalLimit.toString());
            localStorage.setItem('cliente_cpf', cpf);
            localStorage.setItem('cliente_nome', nome);
        }, 2500);
    };

    // NOVO ESTILO: Premium White (Fundo suave, desfoque alto)
    const overlayStyle = "fixed inset-0 z-[9999] flex items-center justify-center bg-white/80 backdrop-blur-2xl p-4";

    if (step === 'loading') return (
        <div className={overlayStyle}>
            <div className="text-center">
                <div className="w-16 h-16 border-4 border-zinc-900 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
                <p className="text-zinc-900 font-black uppercase tracking-[0.2em] text-[10px]">Analisando Score e Serasa...</p>
            </div>
        </div>
    );

    if (step === 'success') {
        return (
            <div className={overlayStyle}>
                <div className="max-w-sm w-full text-center p-10 bg-white rounded-[40px] shadow-2xl border border-zinc-100 animate-in zoom-in">
                    <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-green-100">
                        <i className="fa-solid fa-check text-white text-3xl"></i>
                    </div>
                    <h2 className="text-zinc-900 font-black uppercase text-xl tracking-tighter">Crédito Liberado!</h2>
                    <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest mt-2">Limite para {nome}:</p>
                    <div className="my-8 py-6 bg-zinc-50 rounded-[24px] border border-zinc-100">
                        <p className="text-4xl font-black text-green-600 tracking-tighter italic">
                            R$ {generatedLimit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                    </div>
                    <button
                        onClick={() => onApproved(nome, generatedLimit, cpf)}
                        className="w-full bg-zinc-900 text-white font-black py-5 rounded-2xl uppercase text-[10px] tracking-widest hover:bg-black transition-all shadow-xl shadow-zinc-200"
                    >
                        Acessar Loja
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className={overlayStyle}>
            <form onSubmit={handleCheck} className="relative max-w-md w-full bg-white p-10 rounded-[48px] shadow-[0_32px_80px_rgba(0,0,0,0.1)] border border-zinc-100">
                
                {onClose && (
                    <button 
                        type="button" 
                        onClick={onClose} 
                        className="absolute top-8 right-8 text-zinc-300 hover:text-black transition-colors"
                    >
                        <i className="fa-solid fa-xmark text-xl"></i>
                    </button>
                )}

                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mx-auto mb-4">
                        <i className="fa-brands fa-apple text-white text-2xl"></i>
                    </div>
                    <h2 className="text-zinc-900 text-2xl font-black uppercase tracking-tighter italic">Análise de Crédito</h2>
                    <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-widest mt-1">Consulte seu limite pré-aprovado</p>
                </div>

                <div className="space-y-4">
                    <input
                        required
                        placeholder="NOME COMPLETO"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        className="w-full bg-zinc-50 p-5 rounded-2xl text-zinc-900 font-bold placeholder:text-zinc-300 outline-none border-2 border-transparent focus:border-zinc-900 transition-all text-sm uppercase tracking-wider"
                    />
                    <input
                        required
                        placeholder="000.000.000-00"
                        value={cpf}
                        onChange={handleCpfChange}
                        className="w-full bg-zinc-50 p-5 rounded-2xl text-zinc-900 font-bold placeholder:text-zinc-300 outline-none border-2 border-transparent focus:border-zinc-900 transition-all text-sm tracking-widest"
                    />
                    
                    {error && (
                        <p className="text-red-500 text-[10px] font-black text-center uppercase tracking-widest animate-pulse">
                            {error}
                        </p>
                    )}
                    
                    <button className="w-full bg-blue-600 text-white font-black py-5 rounded-2xl uppercase text-[10px] tracking-[0.2em] shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all mt-4 italic">
                        Consultar Limite 🚀
                    </button>
                </div>
                
                <p className="text-center text-[9px] text-zinc-400 uppercase font-bold mt-8 tracking-widest">
                    Segurança ponta-a-ponta • Protocolo SSL
                </p>
            </form>
        </div>
    );
};

export default PreApprovalGate;