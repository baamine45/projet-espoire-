require("dotenv").config();

const express      = require("express");
const cors         = require("cors");
const helmet       = require("helmet");
const morgan       = require("morgan");
const rateLimit    = require("express-rate-limit");
const errorHandler = require("./middleware/errorHandler");

// ─── Routes ───────────────────────────────────────────────────────────────────
const authRoutes    = require("./routes/authRoutes");
const storeRoutes   = require("./routes/storeRoutes");
const orderRoutes   = require("./routes/orderRoutes");
const userRoutes    = require("./routes/userRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();
const API = `/api/${process.env.API_VERSION || "v1"}`;

// ─── Sécurité ─────────────────────────────────────────────────────────────────
app.use(helmet());
const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "https://projet-espoire.vercel.app",
  ...(process.env.FRONTEND_URL  ? [process.env.FRONTEND_URL]                    : []),
  ...(process.env.FRONTEND_URLS ? process.env.FRONTEND_URLS.split(",")          : []),
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.some((o) => origin === o || origin.endsWith(".vercel.app"))) {
      return callback(null, true);
    }
    if (process.env.NODE_ENV !== "production") return callback(null, true);
    callback(new Error(`CORS bloqué pour : ${origin}`));
  },
  credentials: true,
}));

// ─── Rate limiting ────────────────────────────────────────────────────────────
const isDev = process.env.NODE_ENV !== "production";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: isDev ? 2000 : 200,
  message: { success: false, message: "Trop de requêtes, réessayez plus tard." },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isDev ? 500 : 15,   // dev : illimité en pratique / prod : 15 tentatives
  message: { success: false, message: "Trop de tentatives de connexion. Réessayez dans 15 minutes." },
});

app.use(API, limiter);

// ─── Body parser ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ─── Logging ──────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ─── Routes montées ──────────────────────────────────────────────────────────
app.use(`${API}/auth`,     authLimiter, authRoutes);
app.use(`${API}/stores`,   storeRoutes);
app.use(`${API}/orders`,   orderRoutes);
app.use(`${API}/users`,    userRoutes);
app.use(`${API}/payments`, paymentRoutes);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get(`${API}/health`, (req, res) => {
  res.json({
    success: true,
    message: "Samba Market API opérationnelle",
    version: process.env.API_VERSION || "v1",
    env: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route introuvable : ${req.method} ${req.path}` });
});

// ─── Gestionnaire d'erreurs global ───────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
