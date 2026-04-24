const router  = require("express").Router();
const { protect } = require("../middleware/auth");
const Order   = require("../models/Order");
const payment = require("../services/paymentService");
const { success, error } = require("../utils/apiResponse");

// ─── POST /api/v1/payments/orange-money/initiate ──────────────────────────────
router.post("/orange-money/initiate", protect, async (req, res, next) => {
  try {
    const { orderId, phone } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return error(res, "Commande introuvable", 404);
    if (order.customerId.toString() !== req.user._id.toString()) {
      return error(res, "Accès refusé", 403);
    }
    const result = await payment.initiateOrangeMoney({
      amount: order.finalAmount,
      phone:  phone || req.user.phone,
      orderId: order.orderNumber,
      returnUrl: `${process.env.FRONTEND_URL}/orders/${order._id}`,
    });
    return success(res, result);
  } catch (err) { next(err); }
});

// ─── POST /api/v1/payments/wave/initiate ─────────────────────────────────────
router.post("/wave/initiate", protect, async (req, res, next) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return error(res, "Commande introuvable", 404);
    const result = await payment.initiateWave({
      amount: order.finalAmount,
      phone:  req.user.phone,
      orderId: order.orderNumber,
    });
    return success(res, result);
  } catch (err) { next(err); }
});

// ─── POST /api/v1/payments/webhook/:provider ─────────────────────────────────
router.post("/webhook/:provider", async (req, res, next) => {
  try {
    const { provider } = req.params;
    await payment.handleWebhook(provider, req.body);
    // Mise à jour du statut commande selon le payload
    if (req.body.status === "completed" && req.body.orderId) {
      await Order.findOneAndUpdate(
        { orderNumber: req.body.orderId },
        { paymentStatus: "completed", orderStatus: "confirmed", paymentReference: req.body.reference }
      );
    }
    res.status(200).json({ received: true });
  } catch (err) { next(err); }
});

module.exports = router;
