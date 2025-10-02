import { Client } from "whatsapp-web.js";
import qrcode from "qrcode-terminal";
import XLSX from "xlsx";

// ----- Função de delay -----
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ----- Ler planilha -----
const workbook = XLSX.readFile("./clientes.xlsx");
const sheetName = workbook.SheetNames[0];
const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

// ----- Inicializar WhatsApp -----
const client = new Client();

client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
});

client.on("ready", async () => {
  console.log("✅ Bot conectado ao WhatsApp!");

  for (let cliente of data) {
    if (!cliente.numero || isNaN(cliente.numero)) {
      console.warn(`⚠️ Número inválido para ${cliente.nome_cliente}, pulando...`);
      continue;
    }

    const numero = cliente.numero.toString().trim() + "@c.us";
    // const mensagem = `Olá ${cliente.nome_cliente}, Somos da Óticas Ribeira!`;
    const mensagem = `*Assunto: Ei, ${cliente.nome_cliente}! Olha o que a Ótica Ribeira tem pra você!*\n
E a gente tá com uma coisa boa que só você merece saber! ??
Mas, antes de te contar mais, só queremos ter certeza de que é você mesmo(a) do outro lado da telinha. Se for, dá um “oi” pra gente e já se prepara pra essa novidade exclusiva!
Tamo te esperando, hein?
Um abração,
THIAGO
Obrigado`

    try {
      await client.sendMessage(numero, mensagem);
      console.log(`📩 Mensagem enviada para ${cliente.nome_cliente}`);
    } catch (err) {
      console.error(`❌ Erro ao enviar para ${cliente.nome_cliente}: ${err.message}`);
    }

    // ----- Delay de 45 segundos -----
    await sleep(25000);
  }

  console.log("🚀 Disparo finalizado!");
});

client.initialize();