const { Server } = require("socket.io");

let io;

const init = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const allowed = [
          "http://localhost:3000",
          "http://localhost:3001",
          "https://projet-espoire.vercel.app",
          ...(process.env.FRONTEND_URL  ? [process.env.FRONTEND_URL]           : []),
          ...(process.env.FRONTEND_URLS ? process.env.FRONTEND_URLS.split(",") : []),
        ];
        if (allowed.some((o) => origin === o || origin.endsWith(".vercel.app")) ||
            process.env.NODE_ENV !== "production") {
          return callback(null, true);
        }
        callback(new Error(`CORS socket bloqué pour : ${origin}`));
      },
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
    // Admin rejoint la room de sa boutique
    socket.on("join_store", (storeId) => {
      socket.join(`store_${storeId}`);
    });

    // Client rejoint sa room personnelle
    socket.on("join_customer", (customerId) => {
      socket.join(`customer_${customerId}`);
    });

    socket.on("disconnect", () => {});
  });

  return io;
};

// Notifier l'admin d'une boutique d'une nouvelle commande
const notifyNewOrder = (storeId, order) => {
  if (!io) return;
  io.to(`store_${storeId}`).emit("new_order", {
    orderId:       order._id,
    orderNumber:   order.orderNumber,
    customer:      order.customerName || "Client",
    total:         order.finalAmount,
    itemsCount:    order.items.length,
    paymentMethod: order.paymentMethod,
    createdAt:     order.createdAt,
  });
};

// Notifier l'admin d'un changement de statut
const notifyOrderStatus = (storeId, orderId, status) => {
  if (!io) return;
  io.to(`store_${storeId}`).emit("order_status_updated", { orderId, status });
};

const STATUS_MESSAGES = {
  confirmed:        { title: "Commande confirmée ✅",     body: "Votre commande a été confirmée par la boutique." },
  preparing:        { title: "En préparation 👨‍🍳",         body: "La boutique prépare votre commande." },
  out_for_delivery: { title: "En cours de livraison 🛵",  body: "Votre commande est en route vers vous !" },
  delivered:        { title: "Commande livrée 🎉",         body: "Votre commande a été livrée. Bon appétit !" },
  cancelled:        { title: "Commande annulée ❌",        body: "Votre commande a été annulée." },
};

// Notifier le client d'un changement de statut de sa commande
const notifyCustomer = (customerId, orderId, orderNumber, status) => {
  if (!io) return;
  const msg = STATUS_MESSAGES[status] ?? { title: "Mise à jour commande", body: `Statut : ${status}` };
  io.to(`customer_${customerId}`).emit("order_status_customer", {
    orderId,
    orderNumber,
    status,
    title:     msg.title,
    body:      msg.body,
    changedAt: new Date().toISOString(),
  });
};

const getIO = () => io;

module.exports = { init, notifyNewOrder, notifyOrderStatus, notifyCustomer, getIO };
