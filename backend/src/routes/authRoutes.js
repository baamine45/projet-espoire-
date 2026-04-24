const router = require("express").Router();
const { body } = require("express-validator");
const { validate } = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const ctrl = require("../controllers/authController");

// Règles de validation
const registerRules = [
  body("firstName").trim().notEmpty().withMessage("Prénom requis"),
  body("lastName") .trim().notEmpty().withMessage("Nom requis"),
  body("email")    .isEmail().withMessage("Email invalide").normalizeEmail(),
  body("phone")    .trim().notEmpty().withMessage("Téléphone requis"),
  body("password") .isLength({ min: 8 }).withMessage("Mot de passe : 8 caractères minimum"),
];

const loginRules = [
  body("email")
    .trim()
    .notEmpty().withMessage("Email ou téléphone requis")
    .custom((value) => {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      const isPhone = /^[\d\s()+.\-]+$/.test(value);
      if (!isEmail && !isPhone) throw new Error("Email ou téléphone invalide");
      return true;
    }),
  body("password").notEmpty().withMessage("Mot de passe requis"),
];

router.post("/register",        registerRules, validate, ctrl.register);
router.post("/login",           loginRules,    validate, ctrl.login);
router.post("/refresh",         ctrl.refreshToken);
router.post("/logout",          protect,       ctrl.logout);
router.get ("/me",              protect,       ctrl.getMe);
router.post("/verify-identity", ctrl.verifyIdentity);
router.post("/reset-password",  ctrl.resetPassword);

module.exports = router;
