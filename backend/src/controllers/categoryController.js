const Category = require("../models/Category");
const { success, created, error } = require("../utils/apiResponse");

exports.getCategories = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const categories = await Category.find({ storeId, isActive: true })
      .sort({ displayOrder: 1 });
    return success(res, { categories });
  } catch (err) { next(err); }
};

exports.createCategory = async (req, res, next) => {
  try {
    const storeId = req.params.storeId || req.body.storeId;
    const category = await Category.create({ ...req.body, storeId });
    return created(res, { category }, "Catégorie créée");
  } catch (err) { next(err); }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!category) return error(res, "Catégorie introuvable", 404);
    return success(res, { category }, "Catégorie mise à jour");
  } catch (err) { next(err); }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return error(res, "Catégorie introuvable", 404);
    return success(res, {}, "Catégorie supprimée");
  } catch (err) { next(err); }
};
