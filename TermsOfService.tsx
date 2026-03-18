import React from 'react';

const TermsOfService: React.FC = () => {
  return (
    <div className="bg-white py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 text-center">Termos de Serviço</h1>
          <div className="prose max-w-none text-gray-700 space-y-6">
            <h2 className="text-2xl font-bold">1. Aceitação dos Termos</h2>
            <p>Ao acessar e usar a iPhone Store, você aceita e concorda em estar vinculado pelos termos e disposições deste acordo.</p>

            <h2 className="text-2xl font-bold">2. Uso da Loja</h2>
            <p>Você concorda em usar o site apenas para fins legais e de uma maneira que não infrinja os direitos de, restrinja ou iniba o uso e gozo do site por qualquer terceiro.</p>

            <h2 className="text-2xl font-bold">3. Produtos e Preços</h2>
            <p>Todos os produtos estão sujeitos à disponibilidade e os preços podem ser alterados sem aviso prévio. Nós nos esforçamos para exibir com precisão as cores e imagens de nossos produtos, mas não podemos garantir que a exibição de qualquer cor no monitor do seu computador seja precisa.</p>

            <h2 className="text-2xl font-bold">4. Contas de Usuário</h2>
            <p>Se você criar uma conta em nosso site, você é responsável por manter a segurança de sua conta e é totalmente responsável por todas as atividades que ocorrem sob a conta.</p>

            <h2 className="text-2xl font-bold">5. Limitação de Responsabilidade</h2>
            <p>Em nenhuma circunstância a iPhone Store será responsável por quaisquer danos diretos, indiretos, incidentais, especiais ou consequenciais que resultem do uso ou da incapacidade de usar o site.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsOfService;