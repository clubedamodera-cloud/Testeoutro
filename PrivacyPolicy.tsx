import React from 'react';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="bg-white py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 text-center">Política de Privacidade</h1>
          <div className="prose max-w-none text-gray-700 space-y-6">
            <p>A sua privacidade é importante para nós. É política da iPhone Store respeitar a sua privacidade em relação a qualquer informação sua que possamos coletar no site.</p>
            
            <h2 className="text-2xl font-bold">1. Coleta de Dados</h2>
            <p>Solicitamos informações pessoais apenas quando realmente precisamos delas para lhe fornecer um serviço. Fazemo-lo por meios justos e legais, com o seu conhecimento e consentimento. Também informamos por que estamos coletando e como será usado.</p>
            
            <h2 className="text-2xl font-bold">2. Uso de Dados</h2>
            <p>Apenas retemos as informações coletadas pelo tempo necessário para fornecer o serviço solicitado. Quando armazenamos dados, protegemos dentro de meios comercialmente aceitáveis para evitar perdas e roubos, bem como acesso, divulgação, cópia, uso ou modificação não autorizados.</p>
            
            <h2 className="text-2xl font-bold">3. Cookies</h2>
            <p>O nosso site pode utilizar cookies para melhorar a experiência de navegação. Ao utilizar nosso site, você concorda com o uso de cookies.</p>
            
            <h2 className="text-2xl font-bold">4. Seus Direitos</h2>
            <p>Você é livre para recusar a nossa solicitação de informações pessoais, entendendo que talvez não possamos fornecer alguns dos serviços desejados.</p>
            
            <h2 className="text-2xl font-bold">5. Contato</h2>
            <p>Se você tiver alguma dúvida sobre como lidamos com dados do usuário e informações pessoais, entre em contato conosco.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;