/**
 * Test automatique de toutes les routes
 * Usage : node test-routes.js
 * Le backend doit tourner sur le port 5000
 */

const BASE = "http://localhost:5000/api/v1";

let passed = 0;
let failed = 0;
let token       = "";
let tokenClient = "";
let storeId     = "";
let categoryId  = "";
let productId   = "";
let orderId     = "";

// ─── Utilitaire requête ───────────────────────────────────────────────────────
async function req(method, path, body, authToken) {
  const headers = { "Content-Type": "application/json" };
  if (authToken) headers["Authorization"] = `Bearer ${authToken}`;
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await res.json();
    return { status: res.status, ...json };
  } catch {
    return { status: 0, success: false, message: "Serveur inaccessible" };
  }
}

// ─── Affichage résultat ───────────────────────────────────────────────────────
function check(name, result, expectedStatus) {
  const ok = result.status === expectedStatus && result.success !== false;
  if (ok) {
    console.log(`  ✅  ${name}`);
    passed++;
  } else {
    console.log(`  ❌  ${name}`);
    console.log(`       → Status: ${result.status} | Message: ${result.message || JSON.stringify(result)}`);
    failed++;
  }
  return ok;
}

// ─── Tests ───────────────────────────────────────────────────────────────────
async function run() {
  console.log("\n🧪 Samba Market — Test automatique des routes");
  console.log("═══════════════════════════════════════════\n");

  // ── HEALTH ──────────────────────────────────────────────────────────────────
  console.log("❤️  HEALTH");
  const health = await req("GET", "/health");
  check("GET /health", health, 200);

  // ── AUTH ─────────────────────────────────────────────────────────────────────
  console.log("\n🔐 AUTH");

  // Register
  const reg = await req("POST", "/auth/register", {
    firstName: "Auto", lastName: "Test",
    email: `auto${Date.now()}@test.sn`,
    phone: "77 000 00 01", password: "password123",
  });
  check("POST /auth/register", reg, 201);

  // Login super admin
  const loginAdmin = await req("POST", "/auth/login", {
    email: "superadmin@samba.sn", password: "password123",
  });
  if (check("POST /auth/login (super_admin)", loginAdmin, 200)) {
    token = loginAdmin.data?.accessToken;
  }

  // Login client
  const loginClient = await req("POST", "/auth/login", {
    email: "test@samba.sn", password: "password123",
  });
  if (check("POST /auth/login (customer)", loginClient, 200)) {
    tokenClient = loginClient.data?.accessToken;
  }

  // Login mauvais mot de passe
  const loginWrong = await req("POST", "/auth/login", {
    email: "superadmin@samba.sn", password: "mauvaismdp",
  });
  const wrongOk = loginWrong.status === 401;
  console.log(`  ${wrongOk ? "✅" : "❌"}  POST /auth/login (mauvais mdp → doit retourner 401)`);
  wrongOk ? passed++ : failed++;

  // Me
  const me = await req("GET", "/auth/me", null, token);
  check("GET /auth/me", me, 200);

  // Verify identity
  const verify = await req("POST", "/auth/verify-identity", {
    email: "test@samba.sn", phone: "77 123 45 67",
  });
  check("POST /auth/verify-identity", verify, 200);

  // ── BOUTIQUES ────────────────────────────────────────────────────────────────
  console.log("\n🏪 BOUTIQUES");

  // Lister
  const stores = await req("GET", "/stores");
  if (check("GET /stores", stores, 200)) {
    storeId = stores.data?.[0]?._id || "";
  }

  if (!storeId) {
    console.log("  ⚠️  Aucune boutique trouvée — lancez 'd'abord : node src/seed.js'");
  } else {
    // Voir une boutique
    const store = await req("GET", `/stores/${storeId}`);
    check("GET /stores/:id", store, 200);

    // Modifier boutique
    const upStore = await req("PUT", `/stores/${storeId}`, { description: "Test auto" }, token);
    check("PUT /stores/:id", upStore, 200);

    // Statut boutique
    const stStatus = await req("PATCH", `/stores/${storeId}/status`, { status: "active" }, token);
    check("PATCH /stores/:id/status", stStatus, 200);
  }

  // ── CATÉGORIES ───────────────────────────────────────────────────────────────
  console.log("\n📂 CATÉGORIES");

  if (storeId) {
    // Lister
    const cats = await req("GET", `/stores/${storeId}/categories`);
    if (check("GET /stores/:storeId/categories", cats, 200)) {
      categoryId = cats.data?.categories?.[0]?._id || "";
    }

    // Créer
    const newCat = await req("POST", `/stores/${storeId}/categories`, {
      name: "Test Auto Cat", emoji: "🧪", displayOrder: 99,
    }, token);
    if (check("POST /stores/:storeId/categories", newCat, 201)) {
      const tmpCatId = newCat.data?.category?._id;

      // Modifier
      const upCat = await req("PUT", `/stores/${storeId}/categories/${tmpCatId}`, {
        name: "Test Auto Cat Modifiée",
      }, token);
      check("PUT /stores/:storeId/categories/:id", upCat, 200);

      // Supprimer
      const delCat = await req("DELETE", `/stores/${storeId}/categories/${tmpCatId}`, null, token);
      check("DELETE /stores/:storeId/categories/:id", delCat, 200);
    }
  }

  // ── PRODUITS ─────────────────────────────────────────────────────────────────
  console.log("\n📦 PRODUITS");

  if (storeId && categoryId) {
    // Lister
    const prods = await req("GET", `/stores/${storeId}/products`);
    if (check("GET /stores/:storeId/products", prods, 200)) {
      productId = prods.data?.[0]?._id || "";
    }

    // Créer
    const newProd = await req("POST", `/stores/${storeId}/products`, {
      categoryId,
      name: "Produit Test Auto",
      price: 5000,
      unit: "pièce",
      stock: 10,
    }, token);
    if (check("POST /stores/:storeId/products", newProd, 201)) {
      const tmpProdId = newProd.data?.product?._id;
      if (!productId) productId = tmpProdId;

      // Modifier
      const upProd = await req("PUT", `/stores/${storeId}/products/${tmpProdId}`, {
        price: 4500,
      }, token);
      check("PUT /stores/:storeId/products/:id", upProd, 200);

      // Stock
      const upStock = await req("PATCH", `/stores/${storeId}/products/${tmpProdId}/stock`, {
        stock: 20,
      }, token);
      check("PATCH /stores/:storeId/products/:id/stock", upStock, 200);

      // Supprimer
      const delProd = await req("DELETE", `/stores/${storeId}/products/${tmpProdId}`, null, token);
      check("DELETE /stores/:storeId/products/:id", delProd, 200);
    }
  }

  // ── COMMANDES ────────────────────────────────────────────────────────────────
  console.log("\n🛒 COMMANDES");

  if (storeId && productId && tokenClient) {
    // Créer commande
    const order = await req("POST", "/orders", {
      storeId,
      items: [{ productId, quantity: 1 }],
      deliveryAddress: "Test Auto, Dakar",
      deliveryPhone: "77 000 00 02",
      paymentMethod: "orange_money",
    }, tokenClient);
    if (check("POST /orders", order, 201)) {
      orderId = order.data?.order?._id;
    }

    // Mes commandes
    const myOrders = await req("GET", "/orders/my", null, tokenClient);
    check("GET /orders/my", myOrders, 200);

    if (orderId) {
      // Voir commande
      const oneOrder = await req("GET", `/orders/${orderId}`, null, tokenClient);
      check("GET /orders/:id", oneOrder, 200);

      // Stats admin
      const stats = await req("GET", "/orders/admin/stats", null, token);
      check("GET /orders/admin/stats", stats, 200);

      // Commandes boutique
      const storeOrders = await req("GET", `/orders/store/${storeId}`, null, token);
      check("GET /orders/store/:storeId", storeOrders, 200);

      // Mettre à jour statut
      const upStatus = await req("PATCH", `/orders/${orderId}/status`, {
        status: "confirmed",
      }, token);
      check("PATCH /orders/:id/status", upStatus, 200);
    }
  }

  // ── UTILISATEURS ─────────────────────────────────────────────────────────────
  console.log("\n👤 UTILISATEURS");

  // Mon profil
  const profile = await req("GET", "/users/profile", null, tokenClient);
  check("GET /users/profile", profile, 200);

  // Modifier profil
  const upProfile = await req("PUT", "/users/profile", {
    firstName: "Test Modifié",
  }, tokenClient);
  check("PUT /users/profile", upProfile, 200);

  // Ajouter adresse
  const addr = await req("POST", "/users/addresses", {
    label: "Domicile Test",
    address: "Dakar Test",
    isDefault: true,
  }, tokenClient);
  check("POST /users/addresses", addr, 200);

  // Tous les utilisateurs (super admin)
  const users = await req("GET", "/users/admin/users", null, token);
  check("GET /users/admin/users", users, 200);

  // ── RÉSULTAT FINAL ───────────────────────────────────────────────────────────
  const total = passed + failed;
  console.log("\n═══════════════════════════════════════════");
  console.log(`\n📊 Résultat : ${passed}/${total} tests réussis\n`);
  if (failed === 0) {
    console.log("🎉 Toutes les routes fonctionnent correctement !\n");
  } else {
    console.log(`⚠️  ${failed} route(s) ont échoué — vérifiez les messages ci-dessus\n`);
  }
}

run();
