import React, { useState } from 'react';
import { db } from '../../db';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAuth } from '../../context/AuthContext';
import { ChevronDown, ChevronUp, Lock, Download, AlertCircle, Loader2, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function MyOrders() {
  const { currentUser } = useAuth();
  const [expandedOrders, setExpandedOrders] = useState<Record<string, boolean>>({});
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  // Busca e tratamento dos pedidos/contratos no Dexie
  const orders = useLiveQuery(async () => {
    if (!currentUser?.cpf) return [];
    const userCpf = currentUser.cpf.replace(/\D/g, '');
    const allOrders = await db.orders.toArray();

    return allOrders
      .filter((o: any) => {
        const orderCpf = (o.user?.cpf || '').replace(/\D/g, '');
        return orderCpf === userCpf;
      })
      .map((o: any) => {
        const orderDate = new Date(o.date);
        const hoursActive = Math.abs(new Date().getTime() - orderDate.getTime()) / (1000 * 60 * 60);
        if (o.status === 'Pendente' && hoursActive > 24) o.status = 'Expirado';
        return o;
      })
      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [currentUser]);

  const toggleOrder = (orderId: string) => {
    setExpandedOrders(prev => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const formatCurrency = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  // Lógica de geração de parcelas fictícias para exibição
  const generateInstallments = (baseDate: string, count: number, total: number, entrada: number) => {
    const list = [];
    const valorParaFinanciar = total - entrada;
    const valorParcela = count > 0 ? valorParaFinanciar / count : 0;

    for (let i = 1; i <= count; i++) {
      const date = new Date(baseDate);
      date.setMonth(date.getMonth() + i);
      list.push({
        number: i,
        dueDate: date.toISOString(),
        value: valorParcela
      });
    }
    return list;
  };

  // Handler para download/geração de boletos (Adesão ou Parcelas)
  const handleDownloadBoleto = async (order: any, parcela?: any) => {
    // Se não for parcela, abre o boleto de adesão original
    if (!parcela) {
      if (order.downloadUrl) {
        window.open(order.downloadUrl, '_blank');
      } else {
        alert("Boleto de adesão não disponível.");
      }
      return;
    }

    const loadingKey = `${order.orderId}-${parcela.number}`;
    if (generatingId === loadingKey) return;

    setGeneratingId(loadingKey);

    try {
      const response = await fetch('/api/gerar-boleto-parcela', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          valor: parcela.value.toFixed(2),
          vencimento: new Date(parcela.dueDate).toLocaleDateString('pt-BR'),
          descricao: `Mensalidade ${parcela.number} - Contrato ${order.orderId.toString().slice(-6)}`,
          user: order.user
        })
      });

      const data = await response.json();
      const urlFinal = data.downloadUrl || data.url || (data.point_of_interaction?.transaction_data?.ticket_url);

      if (response.ok && urlFinal) {
        window.open(urlFinal, '_blank');
      } else {
        alert("Erro ao gerar boleto. Tente novamente.");
      }
    } catch (error) {
      alert("Falha ao conectar com o servidor.");
    } finally {
      setGeneratingId(null);
    }
  };

  if (!orders) return <div className="h-96 flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" /></div>;

  return (
    <div className="w-full bg-white dark:bg-gray-900/40 p-6 md:p-10 rounded-[40px] border border-gray-100 dark:border-white/5 shadow-2xl transition-all">
      <header className="mb-10">
        <h2 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 dark:text-white">
          Meus Contratos
        </h2>
      </header>

      {orders.length === 0 ? (
        <div className="py-20 bg-gray-50/50 dark:bg-gray-900/30 rounded-[40px] border-2 border-dashed border-gray-100 dark:border-white/5 flex flex-col items-center justify-center text-center">
          <AlertCircle className="text-gray-300 mb-4" size={40} />
          <p className="text-gray-400 font-black uppercase text-[10px] italic">Nenhum contrato ativo vinculado ao seu CPF</p>
        </div>
      ) : (
        orders.map((order: any) => {
          const isAprovado = order.status === 'Aprovado' || order.status === 'Enviado';
          const isExpirado = order.status === 'Expirado';
          const isExpanded = expandedOrders[order.orderId];
          const valorEntrada = 350;
          const valorTotalContrato = Number(order.cartTotal) || 0;
          const numParcelas = Number(order.installments) || 1;
          const parcelasAgendadas = generateInstallments(order.date, numParcelas, valorTotalContrato, valorEntrada);

          const hoje = new Date();
          const temVencida = parcelasAgendadas.some(p => {
            const paga = order.parcelasPagas?.includes(p.number);
            return new Date(p.dueDate) < hoje && !paga;
          });

          return (
            <div key={order.orderId} className={`rounded-[32px] border-2 transition-all mb-6 overflow-hidden ${isExpanded ? 'border-blue-500 bg-white dark:bg-gray-900' : 'border-gray-50 dark:border-white/5 bg-gray-50/50 dark:bg-white/5'} ${temVencida && isAprovado ? 'border-red-500' : ''}`}>
              
              {/* STATUS BAR */}
              <div className={`px-6 py-4 flex justify-between items-center ${temVencida && isAprovado ? 'bg-red-500' : isAprovado ? 'bg-green-500' : 'bg-blue-600'}`}>
                <span className="text-white font-black text-[9px] uppercase italic tracking-widest flex items-center gap-2">
                  {temVencida && isAprovado && <AlertTriangle size={12} />}
                  {temVencida && isAprovado ? 'Contrato em Atraso - Regularize' : isAprovado ? '✓ Contrato Ativo' : '⌛ Aguardando Adesão'}
                </span>
                <button onClick={() => toggleOrder(order.orderId)} className="bg-white/20 hover:bg-white/30 p-1.5 rounded-lg text-white transition-all">
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
              </div>

              <div className="p-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8">
                  <div>
                    <p className="text-[9px] text-gray-400 font-black uppercase italic mb-1">ID do Contrato</p>
                    <p className="text-xl font-black italic text-gray-900 dark:text-white">#{order.orderId.toString().slice(-8).toUpperCase()}</p>
                  </div>
                  <div className="md:text-right">
                    <p className="text-[9px] text-gray-400 font-black uppercase italic mb-1">Valor Total</p>
                    <p className="text-2xl font-black italic text-blue-500">{formatCurrency(valorTotalContrato)}</p>
                  </div>
                </div>

                {!isAprovado && !isExpirado && (
                  <button
                    onClick={() => handleDownloadBoleto(order)}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-black py-4 rounded-2xl text-[10px] uppercase italic transition-all flex justify-center gap-3 shadow-lg shadow-orange-500/20 active:scale-95"
                  >
                    <Download size={14} /> Pagar Adesão: {formatCurrency(valorEntrada)}
                  </button>
                )}

                {isExpanded && (
                  <div className="mt-8 space-y-3 border-t border-gray-100 dark:border-white/5 pt-6 animate-in fade-in slide-in-from-top-2">
                    <p className="text-[9px] text-gray-400 font-black uppercase italic mb-4 tracking-widest">Plano de Pagamento ({numParcelas}x)</p>
                    
                    {parcelasAgendadas.map((inst) => {
                      const isPaga = order.parcelasPagas?.includes(inst.number);
                      const isVencida = new Date(inst.dueDate) < hoje && !isPaga;
                      const loadingKey = `${order.orderId}-${inst.number}`;
                      const isGenerating = generatingId === loadingKey;

                      return (
                        <div key={inst.number} className={`p-4 rounded-2xl border flex justify-between items-center transition-all ${isPaga ? 'bg-green-50/50 dark:bg-green-500/5 border-green-100 dark:border-green-500/20' : isVencida ? 'bg-red-50 dark:bg-red-500/5 border-red-100 dark:border-red-500/20' : 'bg-white dark:bg-white/5 border-gray-100 dark:border-white/10'}`}>
                          <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-[10px] ${isPaga ? 'bg-green-500 text-white' : isVencida ? 'bg-red-500 text-white' : 'bg-gray-900 dark:bg-white dark:text-black text-white'}`}>
                              {inst.number}
                            </div>
                            <div>
                              <p className={`font-black text-[10px] uppercase italic ${isPaga ? 'text-green-600' : isVencida ? 'text-red-600' : 'text-gray-700 dark:text-gray-300'}`}>
                                {isPaga ? 'Liquidado' : isVencida ? 'Vencido' : 'Mensalidade'}
                              </p>
                              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-tighter">
                                Vencimento: {new Date(inst.dueDate).toLocaleDateString('pt-BR')}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <span className={`font-black text-xs italic ${isPaga ? 'text-green-600' : isVencida ? 'text-red-600' : 'text-gray-900 dark:text-white'}`}>
                              {formatCurrency(inst.value)}
                            </span>

                            {!isAprovado ? (
                              <div className="text-gray-300 flex items-center gap-1.5 text-[9px] font-black uppercase italic">
                                <Lock size={12} /> Bloqueado
                              </div>
                            ) : isPaga ? (
                              <CheckCircle2 size={18} className="text-green-500" />
                            ) : (
                              <button
                                onClick={() => handleDownloadBoleto(order, inst)}
                                disabled={isGenerating}
                                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase italic transition-all flex items-center gap-2 ${isVencida ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' : 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'}`}
                              >
                                {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <><Download size={12} /> {isVencida ? 'Pagar Agora' : 'Boleto'}</>}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}