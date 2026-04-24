const router   = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const { upload, uploadToCloudinary } = require("../middleware/upload");
const storeCtr  = require("../controllers/storeController");
const catCtr    = require("../controllers/categoryController");
const prodCtr   = require("../controllers/productController");

// ── Boutiques publiques ────────────────────────────────────────────────────────
router.get("/",    storeCtr.getStores);
router.get("/:id", storeCtr.getStore);

// ── Gestion boutiques (SuperAdmin) ────────────────────────────────────────────
router.post  ("/",          protect, authorize("super_admin"), storeCtr.createStore);
router.put   ("/:id",       protect, authorize("super_admin","store_admin"), storeCtr.updateStore);
router.delete("/:id",       protect, authorize("super_admin"), storeCtr.deleteStore);
router.patch ("/:id/status",protect, authorize("super_admin"), storeCtr.updateStoreStatus);

// ── Catégories d'une boutique ─────────────────────────────────────────────────
router.get   ("/:storeId/categories",     catCtr.getCategories);
router.post  ("/:storeId/categories",     protect, authorize("store_admin","super_admin"), catCtr.createCategory);
router.put   ("/:storeId/categories/:id", protect, authorize("store_admin","super_admin"), catCtr.updateCategory);
router.delete("/:storeId/categories/:id", protect, authorize("store_admin","super_admin"), catCtr.deleteCategory);

// ── Produits d'une boutique ───────────────────────────────────────────────────
router.get   ("/:storeId/products",             prodCtr.getProducts);
router.get   ("/:storeId/products/:id",          prodCtr.getProduct);
router.post  ("/:storeId/products",             protect, authorize("store_admin","super_admin"), prodCtr.createProduct);
router.put   ("/:storeId/products/:id",          protect, authorize("store_admin","super_admin"), prodCtr.updateProduct);
router.delete("/:storeId/products/:id",          protect, authorize("store_admin","super_admin"), prodCtr.deleteProduct);
router.patch ("/:storeId/products/:id/stock",    protect, authorize("store_admin","super_admin"), prodCtr.updateStock);
router.post  ("/:storeId/products/:id/reviews",  protect, authorize("customer"),                  prodCtr.addReview);
router.post  ("/:storeId/products/upload-image", protect, authorize("store_admin","super_admin"), upload.single("image"), uploadToCloudinary, prodCtr.uploadImage);

module.exports = router;
