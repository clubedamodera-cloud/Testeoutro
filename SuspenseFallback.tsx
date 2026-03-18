import React from 'react';

const SuspenseFallback: React.FC = () => {
  return (
    <div className="flex flex-col justify-center items-center h-screen bg-[#FBFBFD]">
      <div className="relative flex items-center justify-center">
        {/* Anel de expansão (Efeito de onda) */}
        <div className="absolute inset-0 w-20 h-20 border-2 border-blue-500/20 rounded-full animate-ping"></div>
        
        {/* Container do Logo */}
        <div className="relative w-24 h-24 bg-white rounded-[28px] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-zinc-100 flex items-center justify-center animate-pulse">
          <i className="fa-brands fa-apple text-4xl text-zinc-900"></i>
        </div>
      </div>

      {/* Texto de carregamento refinado */}
      <div className="mt-10 flex flex-col items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 animate-pulse">
          Iphone <span className="text-blue-600">Store</span>
        </span>
        <div className="flex gap-1">
            <div className="w-1 h-1 bg-zinc-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-1 h-1 bg-zinc-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-1 h-1 bg-zinc-300 rounded-full animate-bounce"></div>
        </div>
      </div>
    </div>
  );
};

export default SuspenseFallback;