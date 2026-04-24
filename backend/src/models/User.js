const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName:  { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone:     { type: String, required: true, trim: true },
    password:  { type: String, required: true, minlength: 8, select: false },

    address:   { type: String, default: "" },
    latitude:  { type: Number, default: null },
    longitude: { type: Number, default: null },

    role: {
      type: String,
      enum: ["customer", "store_admin", "super_admin"],
      default: "customer",
    },
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", default: null },

    isActive:      { type: Boolean, default: true },
    isVerified:    { type: Boolean, default: false },
    verifiedAt:    { type: Date,    default: null },
    emailVerToken: { type: String,  default: null, select: false },

    refreshToken:  { type: String, default: null, select: false },

    resetCode:       { type: String, default: null, select: false },
    resetCodeExpiry: { type: Date,   default: null, select: false },

    loyaltyPoints: { type: Number, default: 0 },
    totalOrders:   { type: Number, default: 0 },
    totalSpent:    { type: Number, default: 0 },

    addresses: [
      {
        label:     { type: String },
        address:   { type: String },
        latitude:  { type: Number },
        longitude: { type: Number },
        isDefault: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

// Hash du mot de passe avant sauvegarde
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Comparaison mot de passe
userSchema.methods.comparePassword = async function (candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

// Champ virtuel : nom complet
userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

module.exports = mongoose.model("User", userSchema);
