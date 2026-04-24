const User   = require("../models/User");
const bcrypt = require("bcryptjs");
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require("../utils/jwt");
const { success, created, error } = require("../utils/apiResponse");

// ─── POST /api/v1/auth/register ───────────────────────────────────────────────
exports.register = async (req, res, next) => {
  try {
    const firstName = req.body.firstName?.trim();
    const lastName  = req.body.lastName?.trim();
    const email     = req.body.email?.toLowerCase().trim();
    const phone     = req.body.phone?.trim();
    const password  = req.body.password || "";

    const exists = await User.findOne({ email });
    if (exists) {
      return error(res, "Email déjà utilisé", 409);
    }

    const user = await User.create({ firstName, lastName, email, phone, password });

    const accessToken  = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);
    user.refreshToken  = refreshToken;
    await user.save({ validateBeforeSave: false });

    return created(res, { user: sanitize(user), accessToken, refreshToken },
      "Compte créé avec succès");
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/v1/auth/login ──────────────────────────────────────────────────
exports.login = async (req, res, next) => {
  try {
    const rawCredential = req.body.email?.trim() || "";
    const credential = rawCredential.toLowerCase();
    const password = req.body.password || "";

    const normalizedPhone = normalizePhone(rawCredential);
    const phoneRegex = normalizedPhone
      ? buildPhoneRegex(normalizedPhone)
      : null;

    const query = {
      $or: [
        {
          email: {
            $regex: `^${escapeRegex(credential)}$`,
            $options: "i",
          },
        },
      ],
    };

    if (phoneRegex) {
      query.$or.push({
        phone: {
          $regex: `^${phoneRegex}$`,
          $options: "i",
        },
      });
    }

    const user = await User.findOne(query).select("+password +refreshToken");

    if (!user || !(await user.comparePassword(password))) {
      return error(res, "Email ou mot de passe incorrect", 401);
    }
    if (!user.isActive) {
      return error(res, "Compte désactivé. Contactez le support.", 403);
    }

    const accessToken  = signAccessToken(user._id);
    const refreshToken = signRefreshToken(user._id);
    user.refreshToken  = refreshToken;
    await user.save({ validateBeforeSave: false });

    return success(res, { user: sanitize(user), accessToken, refreshToken }, "Connexion réussie");
  } catch (err) {
    next(err);
  }
};

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizePhone(value) {
  return value.replace(/[\s\-().+]/g, "");
}

function buildPhoneRegex(digits) {
  return digits
    .split("")
    .map((char) => escapeRegex(char))
    .join("[\\s\\-().+]*");
}


// ─── POST /api/v1/auth/refresh ────────────────────────────────────────────────
exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return error(res, "Refresh token manquant", 400);

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id).select("+refreshToken");
    if (!user || user.refreshToken !== refreshToken) {
      return error(res, "Refresh token invalide", 401);
    }

    const newAccessToken  = signAccessToken(user._id);
    const newRefreshToken = signRefreshToken(user._id);
    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    return success(res, { accessToken: newAccessToken, refreshToken: newRefreshToken });
  } catch (err) {
    if (err.name === "TokenExpiredError") return error(res, "Refresh token expiré", 401);
    next(err);
  }
};

// ─── POST /api/v1/auth/logout ─────────────────────────────────────────────────
exports.logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    return success(res, {}, "Déconnexion réussie");
  } catch (err) {
    next(err);
  }
};

// ─── GET /api/v1/auth/me ──────────────────────────────────────────────────────
exports.getMe = async (req, res, next) => {
  try {
    return success(res, { user: req.user });
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/v1/auth/verify-identity ───────────────────────────────────────
// Vérifie que l'email + téléphone correspondent à un compte existant
exports.verifyIdentity = async (req, res, next) => {
  try {
    const rawEmail = req.body.email;
    const rawPhone = req.body.phone;
    if (!rawEmail || !rawPhone) {
      return error(res, "Email et téléphone requis", 400);
    }
    const email = rawEmail.toLowerCase().trim();
    const phone = rawPhone.trim();

    const user = await User.findOne({ email });
    if (!user) {
      return error(res, "Aucun compte trouvé avec cet email.", 404);
    }

    // Comparer les téléphones (ignorer espaces et tirets)
    const normalize = (p) => p.replace(/[\s\-().+]/g, "");
    if (normalize(user.phone) !== normalize(phone)) {
      return error(res, "Le numéro de téléphone ne correspond pas à ce compte.", 400);
    }

    return success(res, { userId: user._id }, "Identité vérifiée");
  } catch (err) {
    next(err);
  }
};

// ─── POST /api/v1/auth/reset-password ────────────────────────────────────────
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, phone, newPassword } = req.body;
    if (!email || !phone || !newPassword) {
      return error(res, "Email, téléphone et nouveau mot de passe requis", 400);
    }
    if (newPassword.length < 8) {
      return error(res, "Le mot de passe doit faire au moins 8 caractères", 400);
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return error(res, "Aucun compte trouvé avec cet email.", 404);
    }

    // Re-vérifier le téléphone pour la sécurité
    const normalize = (p) => p.replace(/[\s\-().+]/g, "");
    if (normalize(user.phone) !== normalize(phone.trim())) {
      return error(res, "Le numéro de téléphone ne correspond pas.", 400);
    }

    // Hasher et sauvegarder le nouveau mot de passe
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await User.findByIdAndUpdate(user._id, {
      $set: {
        password:     hashedPassword,
        refreshToken: null,
      },
    });

    return success(res, {}, "Mot de passe modifié avec succès. Connectez-vous.");
  } catch (err) {
    next(err);
  }
};

// ─── Utilitaire : supprimer les champs sensibles ──────────────────────────────
function sanitize(user) {
  const obj = user.toObject();
  delete obj.password;
  delete obj.refreshToken;
  delete obj.emailVerToken;
  return obj;
}
