// ─── Gestionnaire d'erreurs global ───────────────────────────────────────────
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message    = err.message    || "Erreur serveur interne";

  // Erreur de duplication MongoDB (ex: email déjà utilisé)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    statusCode = 409;
    message = `${field.charAt(0).toUpperCase() + field.slice(1)} déjà utilisé`;
  }

  // Erreur de validation Mongoose
  if (err.name === "ValidationError") {
    statusCode = 422;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }

  // ObjectId invalide
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Identifiant invalide";
  }

  if (process.env.NODE_ENV === "development") {
    console.error("❌", err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
