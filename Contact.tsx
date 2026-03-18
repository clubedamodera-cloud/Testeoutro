import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Mail, Phone, MapPin, Clock, Send, ChevronDown, CheckCircle2 } from 'lucide-react';

const FaqItem: React.FC<{
  question: string;
  answer: React.ReactNode;
  isOpen: boolean;
  onClick: () => void;
}> = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className="group border-b border-gray-100 dark:border-gray-800 last:border-0">
      <button
        onClick={onClick}
        className="w-full flex justify-between items-center text-left py-6 focus:outline-none"
      >
        <span className={`text-sm font-black uppercase tracking-widest transition-colors duration-300 ${isOpen ? 'text-blue-600' : 'text-gray-700 dark:text-gray-300 group-hover:text-blue-500'}`}>
          {question}
        </span>
        <ChevronDown className={`w-5 h-5 transition-transform duration-500 text-gray-400 ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
      </button>
      <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="pb-6 text-sm leading-relaxed font-medium text-gray-500 dark:text-gray-400 max-w-2xl">
          {answer}
        </div>
      </div>
    </div>
  );
};

const Contact: React.FC = () => {
  const { addMessage } = useStore();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ loading: false, submitted: false, error: '' });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus({ loading: true, submitted: false, error: '' });

    setTimeout(() => {
        try {
            addMessage({ ...formData });
            setStatus({ loading: false, submitted: true, error: '' });
            setFormData({ name: '', email: '', message: '' });
        } catch (err) {
            setStatus({ loading: false, submitted: false, error: 'Erro no sistema. Tente novamente.' });
        }
    }, 1500);
  };

  const faqData = [
    { question: "Qual é o prazo de entrega?", answer: "Para capitais, operamos com logística prioritária de 3 a 7 dias úteis. Demais regiões variam entre 5 a 15 dias. O rastreio é enviado em tempo real." },
    { question: "Qual a garantia dos aparelhos?", answer: "iPhones Novos possuem 1 ano de garantia global Apple. Seminovos Iphone Store passam por 45 testes técnicos e contam com 6 meses de garantia total exclusiva." },
    { question: "Trocas e Devoluções", answer: (<>Política 'No-Questions-Asked' de 7 dias para arrependimento. Consulte os detalhes em nossa <Link to="/politica-de-trocas" className="text-blue-600 font-bold hover:underline">Central de Trocas</Link>.</>) },
    { question: "Formas de Pagamento", answer: "Checkout criptografado via Mercado Pago. Aceitamos PIX com desconto, Boletos e Cartões em até 12x com as melhores taxas do mercado." }
  ];

  return (
    <div className="bg-[#fbfbfd] dark:bg-gray-950 min-h-screen">
      <div className="container mx-auto px-4 py-20">
        
        {/* Header Hero */}
        <div className="max-w-4xl mx-auto text-center mb-20">
          <h1 className="text-6xl font-black text-gray-900 dark:text-white mb-6 tracking-tighter uppercase italic">
            Suporte <span className="text-blue-600 not-italic">Iphone Store</span>
          </h1>
          <p className="text-lg font-medium text-gray-400 uppercase tracking-[0.2em]">Especialistas prontos para te atender.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          
          {/* Informações de Contato */}
          <div className="lg:col-span-4 space-y-8 order-2 lg:order-1">
            <div className="grid grid-cols-1 gap-4">
              {[
                { icon: MapPin, title: "Headquarters", detail: "Av. Paulista, 1000, SP" },
                { icon: Phone, title: "WhatsApp Iphone Store", detail: "(11) 99654-9832" },
                { icon: Mail, title: "E-mail Oficial", detail: "suporte@iphonestore.com" },
                { icon: Clock, title: "Horário", detail: "Seg - Sex, 09h às 18h" }
              ].map((item, i) => (
                <div key={i} className="group bg-white dark:bg-gray-900 p-6 rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm hover:border-blue-500/30 transition-all">
                  <item.icon className="w-5 h-5 text-blue-600 mb-4" />
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{item.title}</h4>
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-200">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Formulário de Contato */}
          <div className="lg:col-span-8 order-1 lg:order-2">
            <div className="bg-white dark:bg-gray-900 p-10 md:p-12 rounded-[40px] border border-gray-50 dark:border-gray-800 shadow-xl shadow-gray-200/50 dark:shadow-none">
              {status.submitted ? (
                <div className="text-center py-12 animate-in fade-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 className="w-10 h-10 text-green-500" />
                    </div>
                    <h3 className="text-2xl font-black uppercase tracking-tight text-gray-900 dark:text-white mb-2">Mensagem Recebida</h3>
                    <p className="text-gray-500 font-medium mb-8">Nossa equipe de elite responderá em até 2 horas úteis.</p>
                    <button 
                        onClick={() => setStatus({ loading: false, submitted: false, error: '' })} 
                        className="text-[11px] font-black uppercase tracking-widest text-blue-600 hover:text-blue-700 transition-colors"
                    >
                        Novo Atendimento
                    </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Seu Nome</label>
                      <input type="text" name="name" value={formData.name} onChange={handleInputChange} required 
                        className="w-full bg-gray-50 dark:bg-gray-800/50 px-6 py-4 rounded-2xl border-none text-sm font-bold focus:ring-2 focus:ring-blue-600/20 transition-all outline-none" 
                        placeholder="Ex: John Doe" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Seu E-mail</label>
                      <input type="email" name="email" value={formData.email} onChange={handleInputChange} required 
                        className="w-full bg-gray-50 dark:bg-gray-800/50 px-6 py-4 rounded-2xl border-none text-sm font-bold focus:ring-2 focus:ring-blue-600/20 transition-all outline-none" 
                        placeholder="email@exemplo.com" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400 ml-2">Mensagem</label>
                    <textarea name="message" value={formData.message} onChange={handleInputChange} required rows={5} 
                      className="w-full bg-gray-50 dark:bg-gray-800/50 px-6 py-4 rounded-3xl border-none text-sm font-bold focus:ring-2 focus:ring-blue-600/20 transition-all outline-none resize-none" 
                      placeholder="Como podemos ajudar?" />
                  </div>
                  
                  {status.error && <p className="text-red-500 text-[11px] font-black uppercase text-center">{status.error}</p>}
                  
                  <button type="submit" disabled={status.loading} 
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black text-[11px] uppercase tracking-[0.2em] py-5 rounded-2xl transition-all flex items-center justify-center gap-3 disabled:bg-gray-300 dark:disabled:bg-gray-800 shadow-lg shadow-blue-200 dark:shadow-none">
                    {status.loading ? 'Processando...' : (
                      <>ENVIAR SOLICITAÇÃO <Send size={14} /></>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Seção FAQ */}
        <div className="mt-32 max-w-3xl mx-auto">
           <div className="text-center mb-12">
             <h2 className="text-3xl font-black uppercase italic tracking-tighter mb-2">FAQ Rápido</h2>
             <div className="h-1 w-12 bg-blue-600 mx-auto rounded-full"></div>
           </div>
           <div className="bg-white dark:bg-gray-900 px-10 rounded-[40px] border border-gray-50 dark:border-gray-800 shadow-sm">
             {faqData.map((faq, index) => (
               <FaqItem 
                 key={index} 
                 question={faq.question} 
                 answer={faq.answer} 
                 isOpen={openFaq === index} 
                 onClick={() => setOpenFaq(openFaq === index ? null : index)}
               />
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;