require("dotenv").config();
const http      = require("http");
const app       = require("./app");
const connectDB = require("./config/db");
const socket    = require("./services/socketService");

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  const server = http.createServer(app);
  socket.init(server);
  server.listen(PORT, () => {
    console.log(`\n🚀  Serveur Samba Market démarré`);
    console.log(`📍  API      : http://localhost:${PORT}/api/${process.env.API_VERSION || "v1"}`);
    console.log(`❤️   Health   : http://localhost:${PORT}/api/${process.env.API_VERSION || "v1"}/health`);
    console.log(`🌍  Env      : ${process.env.NODE_ENV || "development"}\n`);
  });

  // ─── Graceful shutdown ────────────────────────────────────────────────────────
  const shutdown = (signal) => {
    console.log(`\n${signal} reçu — arrêt propre du serveur…`);
    server.close(() => {
      console.log("Serveur HTTP fermé.");
      process.exit(0);
    });
    // Force-kill après 10 s si le serveur ne ferme pas
    setTimeout(() => {
      console.error("Fermeture forcée après délai.");
      process.exit(1);
    }, 10_000);
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT",  () => shutdown("SIGINT"));

}).catch((err) => {
  console.error("Impossible de démarrer le serveur :", err.message);
  process.exit(1);
});

// ─── Erreurs non gérées ───────────────────────────────────────────────────────
process.on("unhandledRejection", (reason) => {
  console.error("⚠️  unhandledRejection :", reason);
  process.exit(1);
});

process.on("uncaughtException", (err) => {
  console.error("⚠️  uncaughtException :", err.message);
  process.exit(1);
});
