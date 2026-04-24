const jwt  = require("jsonwebtoken");
const User = require("../models/User");

// ─── Vérification du token d'accès ───────────────────────────────────────────
exports.protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Token manquant ou invalide" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password -refreshToken");
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: "Utilisateur introuvable ou désactivé" });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ success: false, message: "Token expiré", code: "TOKEN_EXPIRED" });
    }
    return res.status(401).json({ success: false, message: "Token invalide" });
  }
};

// ─── Restriction par rôle ─────────────────────────────────────────────────────
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Accès refusé. Rôle requis : ${roles.join(", ")}`,
      });
    }
    next();
  };
};

// ─── Vérification que l'admin gère bien cette boutique ───────────────────────
exports.storeOwner = async (req, res, next) => {
  const storeId = req.params.storeId || req.body.storeId;
  if (req.user.role === "super_admin") return next();
  if (!req.user.storeId || req.user.storeId.toString() !== storeId) {
    return res.status(403).json({ success: false, message: "Accès refusé à cette boutique" });
  }
  next();
};
