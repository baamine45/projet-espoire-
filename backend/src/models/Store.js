const mongoose = require("mongoose");

const operatingHoursSchema = new mongoose.Schema(
  {
    open:   { type: String, default: "07:00" },
    close:  { type: String, default: "21:00" },
    closed: { type: Boolean, default: false },
  },
  { _id: false }
);

const storeSchema = new mongoose.Schema(
  {
    name:        { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    slug:        { type: String, unique: true, lowercase: true },

    address:   { type: String, required: true },
    latitude:  { type: Number, required: true },
    longitude: { type: Number, required: true },
    phone:     { type: String, required: true },
    email:     { type: String, required: true, lowercase: true },

    logo:        { type: String, default: "" },
    coverImage:  { type: String, default: "" },

    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    status: {
      type: String,
      enum: ["active", "inactive", "suspended", "pending"],
      default: "pending",
    },

    operatingHours: {
      monday:    { type: operatingHoursSchema, default: {} },
      tuesday:   { type: operatingHoursSchema, default: {} },
      wednesday: { type: operatingHoursSchema, default: {} },
      thursday:  { type: operatingHoursSchema, default: {} },
      friday:    { type: operatingHoursSchema, default: {} },
      saturday:  { type: operatingHoursSchema, default: { open: "08:00", close: "20:00" } },
      sunday:    { type: operatingHoursSchema, default: { open: "09:00", close: "18:00", closed: false } },
    },

    deliveryRadius:  { type: Number, default: 5 },    // km
    deliveryFee:     { type: Number, default: 500 },   // FCFA
    minOrderAmount:  { type: Number, default: 2000 },  // FCFA

    rating:      { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },

    totalOrders:  { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Index géospatial
storeSchema.index({ latitude: 1, longitude: 1 });
storeSchema.index({ status: 1 });

// Slug auto depuis le nom
storeSchema.pre("save", function () {
  if (this.isModified("name") && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
});

module.exports = mongoose.model("Store", storeSchema);
