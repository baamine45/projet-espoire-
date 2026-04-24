const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    storeId:      { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true },
    name:         { type: String, required: true, trim: true },
    description:  { type: String, default: "" },
    emoji:        { type: String, default: "🛒" },
    icon:         { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ storeId: 1, isActive: 1 });

module.exports = mongoose.model("Category", categorySchema);
