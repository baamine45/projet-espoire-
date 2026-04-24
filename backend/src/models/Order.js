const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name:      { type: String, required: true },
    price:     { type: Number, required: true },
    quantity:  { type: Number, required: true, min: 1 },
    subtotal:  { type: Number, required: true },
    unit:      { type: String, default: "pièce" },
    image:     { type: String, default: "" },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status:  { type: String, required: true },
    note:    { type: String, default: "" },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String },

    storeId:    { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "User",  required: true },

    items: { type: [orderItemSchema], required: true },

    deliveryAddress: { type: String, required: true },
    deliveryPhone:   { type: String, required: true },
    latitude:        { type: Number, default: null },
    longitude:       { type: Number, default: null },
    notes:           { type: String, default: "" },

    totalAmount:  { type: Number, required: true },
    deliveryFee:  { type: Number, required: true, default: 500 },
    discount:     { type: Number, default: 0 },
    finalAmount:  { type: Number, required: true },

    paymentMethod: {
      type: String,
      enum: ["orange_money", "wave", "cod"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },
    paymentReference: { type: String, default: "" },

    orderStatus: {
      type: String,
      enum: ["pending","confirmed","preparing","out_for_delivery","delivered","cancelled"],
      default: "pending",
    },
    statusHistory: { type: [statusHistorySchema], default: [] },

    estimatedDeliveryTime: { type: Date, default: null },
    actualDeliveryTime:    { type: Date, default: null },

    cancelReason: { type: String, default: "" },
  },
  { timestamps: true }
);

orderSchema.index({ customerId: 1, orderStatus: 1 });
orderSchema.index({ storeId: 1,    orderStatus: 1 });
orderSchema.index({ orderNumber: 1 });

// Génération automatique du numéro de commande
orderSchema.pre("save", function () {
  if (!this.orderNumber) {
    const ts   = Date.now().toString().slice(-6);
    const rand = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    this.orderNumber = `SAM-${ts}${rand}`;
  }
  if (this.isModified("orderStatus")) {
    this.statusHistory.push({ status: this.orderStatus });
  }
});

module.exports = mongoose.model("Order", orderSchema);
