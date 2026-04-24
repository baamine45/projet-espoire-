const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const ctrl = require("../controllers/userController");

// ── Profil client ──────────────────────────────────────────────────────────────
router.get ("/profile",              protect, ctrl.getProfile);
router.put ("/profile",              protect, ctrl.updateProfile);
router.put ("/password",             protect, ctrl.changePassword);
router.post("/addresses",            protect, ctrl.addAddress);
router.delete("/addresses/:id",      protect, ctrl.deleteAddress);

// ── SuperAdmin : gestion des utilisateurs ────────────────────────────────────
router.get   ("/admin/users",           protect, authorize("super_admin"), ctrl.getAllUsers);
router.patch ("/admin/users/:id/status",protect, authorize("super_admin"), ctrl.toggleUserStatus);
router.post  ("/admin/users/store-admin",protect,authorize("super_admin"), ctrl.createStoreAdmin);

module.exports = router;
