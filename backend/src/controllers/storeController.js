const Store = require("../models/Store");
const { success, created, paginated, error } = require("../utils/apiResponse");

// ─── GET /api/v1/stores ───────────────────────────────────────────────────────
exports.getStores = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, lat, lng, radius } = req.query;
    const query = {};

    // Filtre par statut (par défaut : actives seulement)
    query.status = status || "active";

    // Filtre géographique simple par bounding box si lat/lng fourni
    if (lat && lng && radius) {
      const r  = parseFloat(radius);   // km
      const lt = parseFloat(lat);
      const ln = parseFloat(lng);
      const latDelta = r / 111;        // ~111 km par degré de latitude
      const lngDelta = r / (111 * Math.cos((lt * Math.PI) / 180));
      query.latitude  = { $gte: lt - latDelta, $lte: lt + latDelta };
      query.longitude = { $gte: ln - lngDelta, $lte: ln + lngDelta };
    }

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Store.countDocuments(query);
    const stores = await Store.find(query)
      .select("-adminId")
      .sort({ rating: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return paginated(res, stores, {
      page: parseInt(page), limit: parseInt(limit),
      total, pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/v1/stores/:id ───────────────────────────────────────────────────
exports.getStore = async (req, res, next) => {
  try {
    const store = await Store.findById(req.params.id).populate("adminId", "firstName lastName email phone");
    if (!store) return error(res, "Boutique introuvable", 404);
    return success(res, { store });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/v1/stores ── (SuperAdmin) ──────────────────────────────────────
exports.createStore = async (req, res, next) => {
  try {
    const store = await Store.create(req.body);
    return created(res, { store }, "Boutique créée avec succès");
  } catch (err) {
    next(err);
  }
};

// ─── PUT /api/v1/stores/:id ───────────────────────────────────────────────────
exports.updateStore = async (req, res, next) => {
  try {
    const store = await Store.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!store) return error(res, "Boutique introuvable", 404);
    return success(res, { store }, "Boutique mise à jour");
  } catch (err) {
    next(err);
  }
};

// ─── DELETE /api/v1/stores/:id ── (SuperAdmin) ───────────────────────────────
exports.deleteStore = async (req, res, next) => {
  try {
    const store = await Store.findByIdAndDelete(req.params.id);
    if (!store) return error(res, "Boutique introuvable", 404);
    return success(res, {}, "Boutique supprimée");
  } catch (err) {
    next(err);
  }
};

// ─── PATCH /api/v1/stores/:id/status ── (SuperAdmin) ────────────────────────
exports.updateStoreStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const store = await Store.findByIdAndUpdate(
      req.params.id, { status }, { new: true }
    );
    if (!store) return error(res, "Boutique introuvable", 404);
    return success(res, { store }, `Statut mis à jour : ${status}`);
  } catch (err) {
    next(err);
  }
};
