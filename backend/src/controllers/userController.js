const User   = require("../models/User");
const Order  = require("../models/Order");
const bcrypt = require("bcryptjs");
const { success, paginated, error } = require("../utils/apiResponse");

// ─── GET /api/v1/users/profile ────────────────────────────────────────────────
exports.getProfile = async (req, res, next) => {
  try {
    return success(res, { user: req.user });
  } catch (err) { next(err); }
};

// ─── PUT /api/v1/users/profile ────────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ["firstName","lastName","phone","address","latitude","longitude"];
    const updates = {};
    allowed.forEach((k) => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    return success(res, { user }, "Profil mis à jour");
  } catch (err) { next(err); }
};

// ─── PUT /api/v1/users/password ───────────────────────────────────────────────
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return error(res, "Mot de passe actuel et nouveau requis", 400);
    }
    if (newPassword.length < 8) {
      return error(res, "Le nouveau mot de passe doit faire au moins 8 caractères", 400);
    }
    const user = await User.findById(req.user._id).select("+password");
    if (!user) return error(res, "Utilisateur introuvable", 404);
    if (!(await user.comparePassword(currentPassword))) {
      return error(res, "Mot de passe actuel incorrect", 401);
    }
    // Hash direct — fiable indépendamment du pre-save hook
    const hashed = await bcrypt.hash(newPassword, 12);
    await User.findByIdAndUpdate(req.user._id, { $set: { password: hashed } });
    return success(res, {}, "Mot de passe mis à jour");
  } catch (err) { next(err); }
};

// ─── POST /api/v1/users/addresses ─────────────────────────────────────────────
exports.addAddress = async (req, res, next) => {
  try {
    const { label, address, latitude, longitude, isDefault } = req.body;
    const user = await User.findById(req.user._id);

    if (isDefault) user.addresses.forEach((a) => (a.isDefault = false));
    user.addresses.push({ label, address, latitude, longitude, isDefault: !!isDefault });
    await user.save();
    return success(res, { addresses: user.addresses }, "Adresse ajoutée");
  } catch (err) { next(err); }
};

// ─── DELETE /api/v1/users/addresses/:id ──────────────────────────────────────
exports.deleteAddress = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { addresses: { _id: req.params.id } },
    });
    return success(res, {}, "Adresse supprimée");
  } catch (err) { next(err); }
};

// ─────────────────────────── SUPER ADMIN ─────────────────────────────────────

// ─── GET /api/v1/admin/users ── (super_admin) ─────────────────────────────────
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName:  { $regex: search, $options: "i" } },
        { email:     { $regex: search, $options: "i" } },
      ];
    }

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return paginated(res, users, {
      page: parseInt(page), limit: parseInt(limit),
      total, pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) { next(err); }
};

// ─── PATCH /api/v1/admin/users/:id/status ────────────────────────────────────
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return error(res, "Utilisateur introuvable", 404);
    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    return success(res, { user }, `Utilisateur ${user.isActive ? "activé" : "désactivé"}`);
  } catch (err) { next(err); }
};

// ─── POST /api/v1/admin/users ── créer un store_admin ────────────────────────
exports.createStoreAdmin = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, password, storeId } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return error(res, "Email déjà utilisé", 409);

    const user = await User.create({
      firstName, lastName, email, phone, password,
      role: "store_admin", storeId, isVerified: true,
    });
    return success(res, { user }, "Admin boutique créé", 201);
  } catch (err) { next(err); }
};
