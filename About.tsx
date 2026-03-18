import React from 'react';

const About: React.FC = () => {
  return (
    <div className="bg-white py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4">Sobre a iPhone Store</h1>
          <p className="text-lg text-gray-600 mb-8">Nossa missão é levar a tecnologia Apple até você com segurança, garantia e o melhor atendimento.</p>
        </div>
        <div className="max-w-4xl mx-auto text-gray-700 space-y-6">
          <p>
            Fundada por apaixonados por tecnologia, a iPhone Store nasceu do desejo de criar uma experiência de compra de produtos Apple que fosse simples, confiável e acessível. Acreditamos que todos merecem ter acesso a dispositivos de alta qualidade que facilitam o dia a dia, seja para trabalho, estudo ou lazer.
          </p>
          <p>
            Nossa equipe é formada por especialistas que selecionam e revisam cuidadosamente cada aparelho seminovo, garantindo que eles atendam aos mais altos padrões de qualidade. Para os produtos novos, trabalhamos com fornecedores de confiança para oferecer a você os últimos lançamentos com garantia de fábrica.
          </p>
          <p>
            Mais do que uma loja, queremos ser seu parceiro de confiança no universo Apple. Oferecemos suporte especializado, condições de pagamento flexíveis e entrega rápida para todo o Brasil. Obrigado por escolher a iPhone Store!
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;