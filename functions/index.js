const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

/**
 * Webhook Kiwify para Liberação Automática do Protocolo Reiniciar 40+
 * URL gerada: https://southamerica-east1-protocoloreiniciar40plus.cloudfunctions.net/kiwifyWebhook
 */
exports.kiwifyWebhook = functions.region("southamerica-east1").https.onRequest(async (req, res) => {
  // A Kiwify envia requisições do tipo POST com JSON
  if (req.method !== "POST") {
    return res.status(405).send("Método não permitido. Utilize POST.");
  }

  try {
    const payload = req.body;
    console.log("Recebido Webhook Kiwify:", JSON.stringify(payload));

    // Identificação dos dados do cliente e da compra
    const customer = payload.Customer || payload.customer || {};
    const product = payload.Product || payload.product || {};
    const orderStatus = (payload.order_status || payload.status || "").toLowerCase();
    const rawEmail = customer.email || payload.email;

    if (!rawEmail) {
      console.warn("Webhook recebido sem e-mail do cliente.");
      return res.status(400).json({ error: "E-mail do cliente não fornecido." });
    }

    const email = rawEmail.toLowerCase().trim();

    // 1. Compra Aprovada / Paga
    if (orderStatus === "paid" || orderStatus === "approved") {
      await db.collection("alunas_autorizadas").doc(email).set({
        email: email,
        nome: customer.full_name || customer.name || "",
        telefone: customer.mobile || "",
        produto: product.product_name || "Protocolo Reiniciar 40+",
        produto_id: product.product_id || "",
        order_id: payload.order_id || payload.order_ref || "",
        valor: payload.order_amount || payload.amount || "",
        data_aprovacao: admin.firestore.FieldValue.serverTimestamp(),
        ativo: true
      }, { merge: true });

      console.log(`✅ Acesso liberado para a aluna: ${email}`);
      return res.status(200).json({ success: true, message: `Aluna ${email} autorizada com sucesso!` });
    }

    // 2. Reembolso ou Chargeback (Revogação de Acesso)
    if (orderStatus === "refunded" || orderStatus === "chargedback") {
      await db.collection("alunas_autorizadas").doc(email).set({
        ativo: false,
        status_motivo: orderStatus,
        data_revogacao: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      console.log(`⛔ Acesso revogado para: ${email} (Motivo: ${orderStatus})`);
      return res.status(200).json({ success: true, message: `Acesso de ${email} suspenso por ${orderStatus}.` });
    }

    // Outros status informativos (ex: boleto gerado, aguardando pagamento)
    console.log(`ℹ️ Status ${orderStatus} recebido para ${email}. Nenhuma ação necessária.`);
    return res.status(200).json({ received: true, status: orderStatus });

  } catch (error) {
    console.error("Erro processando webhook da Kiwify:", error);
    return res.status(500).json({ error: "Erro interno no servidor.", details: error.message });
  }
});
