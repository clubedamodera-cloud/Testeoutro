import express from 'express';
import cors from 'cors';
import { MercadoPagoConfig, Payment } from 'mercadopago';

const app = express();
app.use(express.json());
app.use(cors());

const client = new MercadoPagoConfig({ 
    accessToken: process.env.MERCADO_PAGO_TOKEN || 'APP_USR-1796774952083828-031609-8d7e712c3bb108fed244937c3d19a38b-518686105' 
});

// Helper para logs
const logMPErro = (error) => {
    console.log("\n❌ --- ERRO DETECTADO NO MERCADO PAGO ---");
    if (error.cause && Array.isArray(error.cause)) {
        error.cause.forEach(err => console.log(`⚠️ ${err.description} (${err.code})`));
    } else {
        console.log("Mensagem:", error.message);
    }
};

const prepararPayer = (user) => {
    const nome = (user.name || 'Cliente Particular').trim();
    const partes = nome.split(' ');
    return {
        email: user.email,
        first_name: partes[0],
        last_name: partes.length > 1 ? partes.slice(1).join(' ') : 'Sobrenome',
        identification: { type: 'CPF', number: user.cpf ? user.cpf.replace(/\D/g, '') : '' },
        address: {
            zip_code: user.cep ? user.cep.replace(/\D/g, '') : '01001000',
            street_name: user.logradouro || 'Rua',
            street_number: String(user.numero || '1'),
            neighborhood: user.bairro || 'Bairro',
            city: user.cidade || 'Cidade',
            federal_unit: (user.estado || 'SP').toUpperCase().trim()
        }
    };
};

// --- ROTAS COM PREFIXO /API PARA VERCEL ---

app.post('/api/criar-boleto', async (req, res) => {
    try {
        const { cartTotal, user, paymentType, installments } = req.body;
        const valorCalculado = paymentType === 'parcelado' ? 350.00 : (Number(cartTotal) * 0.95);
        
        const payment = new Payment(client);
        const result = await payment.create({ 
            body: {
                transaction_amount: parseFloat(valorCalculado.toFixed(2)),
                description: paymentType === 'parcelado' ? "Taxa de Adesao" : "Compra a Vista",
                payment_method_id: 'bolbradesco',
                payer: prepararPayer(user)
            }
        });

        const linkBoleto = result.transaction_details?.external_resource_url;
        if (linkBoleto) {
            res.json({
                orderId: `ORD-${result.id}`,
                downloadUrl: linkBoleto,
                status: "Pendente",
                installments,
                cartTotal: Number(cartTotal),
                user
            });
        } else {
            res.status(500).json({ error: "Link não gerado" });
        }
    } catch (error) {
        logMPErro(error);
        res.status(400).json({ error: error.message });
    }
});

app.post('/api/gerar-boleto-parcela', async (req, res) => {
    try {
        const { valor, vencimento, descricao, user } = req.body;
        const date = new Date();
        date.setDate(date.getDate() + 27); 

        const expirationISO = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}T23:59:59.000-03:00`;

        const payment = new Payment(client);
        const result = await payment.create({ 
            body: {
                transaction_amount: parseFloat(valor),
                description: `${descricao} | Ref: ${vencimento}`,
                payment_method_id: 'bolbradesco',
                date_of_expiration: expirationISO,
                payer: prepararPayer(user)
            }
        });

        const url = result.transaction_details?.external_resource_url;
        if (url) res.json({ downloadUrl: url });
        else res.status(500).json({ error: "URL não retornada" });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Rota de teste para ver se o backend está vivo
app.get('/api/teste', (req, res) => res.json({ status: "Backend Online na Vercel" }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 Servidor pronto na porta ${PORT}`));

export default app;