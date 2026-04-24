/**
 * Service de paiement — Orange Money & Wave
 * En production, remplacer les fonctions stub par les vraies intégrations API.
 */

// ─── Orange Money ─────────────────────────────────────────────────────────────
exports.initiateOrangeMoney = async ({ amount, phone, orderId, returnUrl }) => {
  // TODO: appel réel à l'API Orange Money Sénégal
  // https://api.orange.com/orange-money-webpay/dev/v1/webpayment
  console.log(`[OrangeMoney] Initiation paiement ${amount} FCFA pour commande ${orderId}`);
  return {
    success: true,
    paymentUrl: `https://payment.orange.com/demo?amount=${amount}&ref=${orderId}`,
    reference: `OM-${Date.now()}`,
  };
};

exports.verifyOrangeMoney = async (reference) => {
  // TODO: vérification du statut du paiement
  console.log(`[OrangeMoney] Vérification paiement ${reference}`);
  return { success: true, status: "completed" };
};

// ─── Wave ─────────────────────────────────────────────────────────────────────
exports.initiateWave = async ({ amount, phone, orderId }) => {
  // TODO: appel réel à l'API Wave
  // https://api.wave.com/v1/checkout/sessions
  console.log(`[Wave] Initiation paiement ${amount} FCFA pour commande ${orderId}`);
  return {
    success: true,
    checkoutUrl: `https://pay.wave.com/c/demo_${orderId}`,
    waveClientId: `WAVE-${Date.now()}`,
  };
};

exports.verifyWave = async (waveClientId) => {
  console.log(`[Wave] Vérification paiement ${waveClientId}`);
  return { success: true, status: "completed" };
};

// ─── Webhook handler ─────────────────────────────────────────────────────────
exports.handleWebhook = async (provider, payload) => {
  console.log(`[Webhook] ${provider}:`, payload);
  return { received: true };
};
