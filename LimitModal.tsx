import React from 'react';

interface LimitModalProps {
  isOpen: boolean;
  onClose: () => void;
  total: number;
  limite: number;
  message?: string; 
}

const LimitModal: React.FC<LimitModalProps> = ({ isOpen, onClose, total, limite, message }) => {
  if (!isOpen) return null;

  const isPendingError = message?.includes("pendente");
  const handleAction = () => {
    onClose();
    window.location.href = '/'; 
  };

  const limiteFormatado = limite.toLocaleString('pt-BR', { 
    style: 'currency', 
    currency: 'BRL', 
    minimumFractionDigits: 2 
  });

  const mensagemCorrigida = message?.replace(/R\$\s?(\d+(\.\d+)*)/g, limiteFormatado);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-white/60 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white rounded-[40px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)] max-w-md w-full overflow-hidden border border-zinc-100 transform animate-in zoom-in-95 duration-300">
        <div className="p-10">
          <div className="flex items-center justify-center w-20 h-20 bg-zinc-50 rounded-full mb-8 mx-auto">
            <span className="text-4xl">{isPendingError ? "⏳" : "🚫"}</span>
          </div>
          
          <h3 className="text-2xl font-black text-center text-zinc-900 mb-4 uppercase tracking-tighter">
            {isPendingError ? "Ação Bloqueada" : "Crédito Insuficiente"}
          </h3>
          
          <div className="space-y-6 text-center mb-8">
            <p className="text-zinc-500 text-base font-medium leading-relaxed">
                {mensagemCorrigida || `Seu limite de ${limiteFormatado} não cobre o total de R$ ${total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`}
            </p>
            
            <div className="bg-blue-50/50 p-5 rounded-[24px] border border-blue-100">
              <p className="text-blue-700 text-[11px] font-black uppercase tracking-wider leading-relaxed">
                {isPendingError 
                  ? "Regularize seus débitos para liberar novas compras no seu CPF." 
                  : "Dica: Tente utilizar outro CPF ou remova itens do carrinho."}
              </p>
            </div>
          </div>

          <button 
            onClick={handleAction}
            className="w-full bg-zinc-900 text-white font-black py-5 rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-zinc-200 uppercase text-[10px] tracking-widest"
          >
            Voltar ao Início
          </button>
        </div>
      </div>
    </div>
  );
};

export default LimitModal;