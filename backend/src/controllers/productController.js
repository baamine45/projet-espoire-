const Product  = require("../models/Product");
const { success, created, paginated, error } = require("../utils/apiResponse");

// ─── GET /api/v1/stores/:storeId/products ─────────────────────────────────────
exports.getProducts = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { page = 1, limit = 30, categoryId, search, inStock } = req.query;

    const query = { storeId, isActive: true };
    if (categoryId) query.categoryId = categoryId;
    if (inStock === "true") query.stock = { $gt: 0 };
    if (search) query.$text = { $search: search };

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate("categoryId", "name emoji")
      .sort({ totalSold: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    return paginated(res, products, {
      page: parseInt(page), limit: parseInt(limit),
      total, pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (err) { next(err); }
};

// ─── GET /api/v1/stores/:storeId/products/:id ────────────────────────────────
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("categoryId", "name emoji")
      .populate("reviews.userId", "firstName lastName");
    if (!product) return error(res, "Produit introuvable", 404);
    return success(res, { product });
  } catch (err) { next(err); }
};

// ─── POST /api/v1/stores/:storeId/products ── (store_admin) ──────────────────
exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create({
      ...req.body,
      storeId: req.params.storeId || req.user.storeId,
    });
    return created(res, { product }, "Produit créé avec succès");
  } catch (err) { next(err); }
};

// ─── PUT /api/v1/stores/:storeId/products/:id ────────────────────────────────
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!product) return error(res, "Produit introuvable", 404);
    return success(res, { product }, "Produit mis à jour");
  } catch (err) { next(err); }
};

// ─── DELETE /api/v1/stores/:storeId/products/:id ─────────────────────────────
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return error(res, "Produit introuvable", 404);
    return success(res, {}, "Produit supprimé");
  } catch (err) { next(err); }
};

// ─── PATCH /api/v1/stores/:storeId/products/:id/stock ────────────────────────
exports.updateStock = async (req, res, next) => {
  try {
    const { stock } = req.body;
    if (stock === undefined || stock < 0) return error(res, "Stock invalide", 400);
    const product = await Product.findByIdAndUpdate(
      req.params.id, { stock }, { new: true }
    );
    if (!product) return error(res, "Produit introuvable", 404);
    return success(res, { product }, "Stock mis à jour");
  } catch (err) { next(err); }
};

// ─── POST /api/v1/stores/:storeId/products/upload-image ── (store_admin) ─────
exports.uploadImage = async (req, res, next) => {
  try {
    if (!req.file) return error(res, "Aucune image fournie", 400);
    return success(res, { url: req.file.path }, "Image uploadée avec succès");
  } catch (err) { next(err); }
};

// ─── POST /api/v1/stores/:storeId/products/:id/reviews ── (customer) ─────────
exports.addReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return error(res, "Produit introuvable", 404);

    // Un seul avis par utilisateur
    const exists = product.reviews.find(
      (r) => r.userId.toString() === req.user._id.toString()
    );
    if (exists) return error(res, "Vous avez déjà laissé un avis", 409);

    product.reviews.push({
      userId: req.user._id,
      userName: `${req.user.firstName} ${req.user.lastName}`,
      rating, comment,
    });
    product.recalcRating();
    await product.save();

    return success(res, { product }, "Avis ajouté");
  } catch (err) { next(err); }
};
