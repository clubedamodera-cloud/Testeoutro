import React from 'react';

const ExchangePolicy: React.FC = () => {
  return (
    <div className="bg-white py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 text-center">Política de Trocas e Devoluções</h1>
          <div className="prose max-w-none text-gray-700 space-y-6">
            <h2 className="text-2xl font-bold">1. Direito de Arrependimento</h2>
            <p>O cliente tem o prazo de 7 (sete) dias corridos, a contar da data de recebimento do produto, para desistir da compra e solicitar a devolução do valor pago, conforme o Art. 49 do Código de Defesa do Consumidor.</p>

            <h2 className="text-2xl font-bold">2. Condições para Troca/Devolução</h2>
            <p>Para que a troca ou devolução seja efetuada, o produto deverá ser devolvido na embalagem original, sem indícios de uso, acompanhado de todos os acessórios.</p>

            <h2 className="text-2xl font-bold">3. Produtos com Defeito</h2>
            <p>Em caso de produtos com defeito de fabricação, o cliente deverá entrar em contato conosco em até 90 (noventa) dias corridos a partir da data de recebimento. O produto será analisado e, se constatado o defeito, providenciaremos a troca por um produto igual ou o conserto, conforme a disponibilidade e a política de garantia.</p>

            <h2 className="text-2xl font-bold">4. Procedimento</h2>
            <p>Para solicitar uma troca ou devolução, entre em contato com nosso serviço de atendimento ao cliente através do e-mail contato@iphonestore.com, informando o número do pedido e o motivo da solicitação.</p>

            <h2 className="text-2xl font-bold">5. Prazo para Reembolso</h2>
            <p>O reembolso de valores será processado após o recebimento e análise das condições do produto devolvido. O estorno será realizado no mesmo meio de pagamento utilizado na compra.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExchangePolicy;