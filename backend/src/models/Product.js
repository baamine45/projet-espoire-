const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName:  { type: String, required: true },
    rating:    { type: Number, required: true, min: 1, max: 5 },
    comment:   { type: String, default: "" },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    storeId:     { type: mongoose.Schema.Types.ObjectId, ref: "Store",    required: true },
    categoryId:  { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },

    name:        { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    sku:         { type: String, default: "" },

    price:         { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: null },
    unit:          { type: String, default: "pièce" },

    images:  { type: [String], default: [] },
    stock:   { type: Number, required: true, min: 0, default: 0 },
    isActive:{ type: Boolean, default: true },

    rating:      { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    reviews:     { type: [reviewSchema], default: [] },

    totalSold: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ storeId: 1, categoryId: 1, isActive: 1 });
productSchema.index({ name: "text", description: "text" });
productSchema.index({ sku: 1 });

// Recalcul automatique du rating moyen
productSchema.methods.recalcRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0;
    this.reviewCount = 0;
  } else {
    const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
    this.rating = Math.round((sum / this.reviews.length) * 10) / 10;
    this.reviewCount = this.reviews.length;
  }
};

module.exports = mongoose.model("Product", productSchema);
