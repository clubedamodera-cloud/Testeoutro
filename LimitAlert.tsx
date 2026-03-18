import React from 'react';

interface LimitAlertProps {
    isOpen: boolean;
    onClose: () => void;
    total: number;
    limite: number;
}

const LimitAlert: React.FC<LimitAlertProps> = ({ isOpen, onClose, total, limite }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/20 backdrop-blur-md">
            <div className="bg-white rounded-[32px] shadow-2xl max-w-sm w-full p-8 border border-zinc-100 animate-in fade-in zoom-in duration-300">
                <div className="flex items-center justify-center w-16 h-16 bg-red-50 rounded-full mb-6 mx-auto">
                    <i className="fa-solid fa-triangle-exclamation text-2xl text-red-500"></i>
                </div>
                
                <h3 className="text-xl font-black text-center text-zinc-900 mb-2 uppercase tracking-tighter">
                    Limite Excedido
                </h3>
                
                <p className="text-zinc-500 text-center mb-8 text-sm font-medium leading-relaxed">
                    O valor de <span className="font-bold text-red-500">R$ {total.toLocaleString('pt-BR')}</span> ultrapassa seu limite disponível de R$ {limite.toLocaleString('pt-BR')}.
                </p>

                <button 
                    onClick={onClose}
                    className="w-full bg-zinc-900 text-white font-black py-4 rounded-2xl hover:bg-black transition-all uppercase text-[10px] tracking-widest shadow-lg shadow-zinc-200"
                >
                    Entendido
                </button>
            </div>
        </div>
    );
};

export default LimitAlert;