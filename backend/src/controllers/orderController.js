const Order   = require("../models/Order");
const Product = require("../models/Product");
const Store   = require("../models/Store");
const User    = require("../models/User");
const { success, created, paginated, error } = require("../utils/apiResponse");
const socket  = require("../services/socketService");

// ─── POST /api/v1/orders ── Créer une commande ─────────────────────────────
exports.createOrder = async (req, res, next) => {
  try {
    const {
      storeId, items, deliveryAddress, deliveryPhone,
      latitude, longitude, notes, paymentMethod,
    } = req.body;

    // Vérification de la boutique
    const store = await Store.findById(storeId);
    if (!store || store.status !== "active") {
      return error(res, "Boutique indisponible", 400);
    }

    // Calcul des totaux et vérification du stock
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return error(res, `Produit introuvable : ${item.productId}`, 400);
      }
      if (product.stock < item.quantity) {
        return error(res, `Stock insuffisant pour : ${product.name}`, 400);
      }

      const price    = product.discountPrice ?? product.price;
      const subtotal = price * item.quantity;
      totalAmount   += subtotal;

      orderItems.push({
        productId: product._id,
        name:      product.name,
        price,
        quantity:  item.quantity,
        subtotal,
        unit:      product.unit,
        image:     product.images[0] || "",
      });
    }

    if (totalAmount < store.minOrderAmount) {
      return error(res, `Commande minimum : ${store.minOrderAmount} FCFA`, 400);
    }

    const finalAmount = totalAmount + store.deliveryFee;

    // Création de la commande
    const order = await Order.create({
      storeId, customerId: req.user._id, items: orderItems,
      deliveryAddress, deliveryPhone, latitude, longitude, notes,
      paymentMethod, totalAmount,
      deliveryFee: store.deliveryFee, discount: 0, finalAmount,
      estimatedDeliveryTime: new Date(Date.now() + 30 * 60 * 1000), // +30 min
    });

    // Décrémenter le stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity, totalSold: item.quantity },
      });
    }

    // Statistiques client
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalOrders: 1, totalSpent: finalAmount, loyaltyPoints: Math.floor(finalAmount / 100) },
    });

    // Statistiques boutique
    await Store.findByIdAndUpdate(storeId, {
      $inc: { totalOrders: 1, totalRevenue: finalAmount },
    });

    // Notification temps réel à l'admin de la boutique
    socket.notifyNewOrder(storeId, {
      _id:           order._id,
      orderNumber:   order.orderNumber,
      customerName:  `${req.user.firstName} ${req.user.lastName}`,
      finalAmount:   order.finalAmount,
      items:         order.items,
      paymentMethod: order.paymentMethod,
      createdAt:     order.createdAt,
    });

    return created(res, { order }, "Commande créée avec succès");
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/v1/orders ── Mes commandes (client) ─────────────────────────────
exports.getMyOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = { customerId: req.user._id };
    if (status) query.orderStatus = status;

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate("storeId", "name address")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return paginated(res, orders, {
      page: parseInt(page), limit: parseInt(limit),
      total, pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) { next(err); }
};

// ─── GET /api/v1/orders/:id ───────────────────────────────────────────────────
exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("storeId",    "name address phone")
      .populate("customerId", "firstName lastName phone");

    if (!order) return error(res, "Commande introuvable", 404);

    // Accès : propriétaire de la commande, admin de la boutique, ou superadmin
    const isOwner      = order.customerId?._id?.toString() === req.user._id.toString();
    const isStoreAdmin = req.user.storeId?.toString() === (order.storeId?._id ?? order.storeId)?.toString();
    const isSuperAdmin = req.user.role === "super_admin";

    if (!isOwner && !isStoreAdmin && !isSuperAdmin) {
      return error(res, "Accès refusé", 403);
    }

    return success(res, { order });
  } catch (err) { next(err); }
};

// ─── GET /api/v1/stores/:storeId/orders ── (store_admin) ─────────────────────
exports.getStoreOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = { storeId: req.params.storeId };
    if (status) query.orderStatus = status;

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate("customerId", "firstName lastName phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return paginated(res, orders, {
      page: parseInt(page), limit: parseInt(limit),
      total, pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) { next(err); }
};

// ─── PATCH /api/v1/orders/:id/status ── (store_admin) ────────────────────────
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const allowed = ["confirmed","preparing","out_for_delivery","delivered","cancelled"];
    if (!allowed.includes(status)) return error(res, "Statut invalide", 400);

    const order = await Order.findById(req.params.id);
    if (!order) return error(res, "Commande introuvable", 404);

    // Autorisation
    const isStoreAdmin = req.user.storeId?.toString() === order.storeId.toString();
    if (!isStoreAdmin && req.user.role !== "super_admin") {
      return error(res, "Accès refusé", 403);
    }

    order.orderStatus = status;
    if (status === "delivered") {
      order.actualDeliveryTime = new Date();
      order.paymentStatus = order.paymentMethod === "cod" ? "completed" : order.paymentStatus;
    }
    if (status === "cancelled" && req.body.cancelReason) {
      order.cancelReason = req.body.cancelReason;
      // Remettre en stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity, totalSold: -item.quantity },
        });
      }
    }

    await order.save();
    if (note) {
      await Order.findByIdAndUpdate(order._id, {
        $set: { [`statusHistory.${order.statusHistory.length}.note`]: note },
      });
    }

    // Notification admin
    socket.notifyOrderStatus(order.storeId.toString(), order._id.toString(), status);
    // Notification client
    socket.notifyCustomer(order.customerId.toString(), order._id.toString(), order.orderNumber, status);

    return success(res, { order }, `Statut mis à jour : ${status}`);
  } catch (err) { next(err); }
};

// ─── PATCH /api/v1/orders/:id/payment ── confirmation paiement mobile ────────
exports.confirmPayment = async (req, res, next) => {
  try {
    const { paymentReference } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus: "completed", paymentReference, orderStatus: "confirmed" },
      { new: true }
    );
    if (!order) return error(res, "Commande introuvable", 404);
    return success(res, { order }, "Paiement confirmé");
  } catch (err) { next(err); }
};

// ─── GET /api/v1/admin/orders/stats ── tableau de bord admin ─────────────────
exports.getOrderStats = async (req, res, next) => {
  try {
    const storeId = req.user.role === "super_admin" ? undefined : req.user.storeId;
    const matchQuery = storeId ? { storeId } : {};

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalToday, pending, revenue] = await Promise.all([
      Order.countDocuments({ ...matchQuery, createdAt: { $gte: today } }),
      Order.countDocuments({ ...matchQuery, orderStatus: "pending" }),
      Order.aggregate([
        { $match: { ...matchQuery, orderStatus: "delivered", createdAt: { $gte: today } } },
        { $group: { _id: null, total: { $sum: "$finalAmount" } } },
      ]),
    ]);

    return success(res, {
      todayOrders: totalToday,
      pendingOrders: pending,
      todayRevenue: revenue[0]?.total || 0,
    });
  } catch (err) { next(err); }
};
