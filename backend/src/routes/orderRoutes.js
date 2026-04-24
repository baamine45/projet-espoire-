const router = require("express").Router();
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { protect, authorize } = require("../middleware/auth");
const ctrl = require("../controllers/orderController");

const createRules = [
  body("storeId")          .notEmpty().withMessage("storeId requis").isMongoId().withMessage("storeId invalide"),
  body("items")            .isArray({ min: 1 }).withMessage("Articles requis"),
  body("items.*.productId") .notEmpty().withMessage("productId requis").isMongoId().withMessage("productId invalide"),
  body("items.*.quantity")  .isInt({ min: 1 }).withMessage("Quantité invalide"),
  body("deliveryAddress")  .notEmpty().withMessage("Adresse de livraison requise"),
  body("deliveryPhone")    .notEmpty().withMessage("Téléphone requis"),
  body("paymentMethod")    .isIn(["orange_money","wave","cod"]).withMessage("Mode de paiement invalide"),
];

// ── Routes statiques en premier (avant /:id) ──────────────────────────────────
router.get ("/my",                     protect,                                          ctrl.getMyOrders);
router.get ("/admin/stats",            protect, authorize("store_admin","super_admin"),  ctrl.getOrderStats);
router.get ("/store/:storeId",         protect, authorize("store_admin","super_admin"),  ctrl.getStoreOrders);

// ── Commandes client ──────────────────────────────────────────────────────────
router.post("/",     protect, authorize("customer","store_admin","super_admin"), createRules, validate, ctrl.createOrder);

// ── Routes dynamiques avec /:id (en dernier) ──────────────────────────────────
router.get   ("/:id",         protect,                                         ctrl.getOrder);
router.patch ("/:id/payment", protect,                                         ctrl.confirmPayment);
router.patch ("/:id/status",  protect, authorize("store_admin","super_admin"), ctrl.updateOrderStatus);

module.exports = router;
