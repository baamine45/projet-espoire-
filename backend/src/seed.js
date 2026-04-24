/**
 * Script de seed — remplit MongoDB avec des données de test
 * Usage : node src/seed.js
 */
require("dotenv").config();
const mongoose = require("mongoose");

const User     = require("./models/User");
const Store    = require("./models/Store");
const Category = require("./models/Category");
const Product  = require("./models/Product");

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.DB_NAME });
  console.log("✅ MongoDB connecté");

  // ── Suppression des anciens index problématiques ───────────────────────────
  try { await User.collection.dropIndex("phone_1");   } catch { /* ok */ }
  try { await Product.collection.dropIndex("sku_1");  } catch { /* ok */ }
  console.log("🗑️  Anciens index supprimés");

  // ── Nettoyage (garde les vrais comptes clients, supprime seulement les comptes seed) ──
  const SEED_EMAILS = [
    "superadmin@samba.sn",
    "sambabapontpharmacie@gmail.com",
    "sambabaalmadies@gmail.com",
    "rahmatoulah@gmail.com",
    "isbsambaba@gmail.com",
    "test@samba.sn",
  ];
  await Promise.all([
    User.deleteMany({ email: { $in: SEED_EMAILS } }),
    Store.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
  ]);
  console.log("🗑️  Comptes seed supprimés (vrais comptes clients conservés)");

    // ── Super Admin ────────────────────────────────────────────────────────────
  // Note: ne pas pré-hasher — le pre('save') hook du modèle s'en charge
  const superAdmin = await User.create({
    firstName: "Super",
    lastName:  "Admin",
    email:     "superadmin@samba.sn",
    phone:     "+221 77 000 00 00",
    password:  "Samba@Super2025!",
    role:      "super_admin",
    isActive:  true,
  });
  console.log("👑 Super Admin créé :", superAdmin.email);

  // ── Admins Boutiques ───────────────────────────────────────────────────────
  const adminPont = await User.create({
    firstName: "Samba",
    lastName:  "Ba",
    email:     "sambabapontpharmacie@gmail.com",
    phone:     "+221 77 171 07 49",
    password:  "SambaPont@2025!",
    role:      "store_admin",
    isActive:  true,
  });

  const adminAlmadies = await User.create({
    firstName: "Samba",
    lastName:  "Ba",
    email:     "sambabaalmadies@gmail.com",
    phone:     "+221 77 171 07 50",
    password:  "SambaAlmadies@2025!",
    role:      "store_admin",
    isActive:  true,
  });

  const adminRahma = await User.create({
    firstName: "Rahmatoulah",
    lastName:  "Diop",
    email:     "rahmatoulah@gmail.com",
    phone:     "+221 77 234 56 78",
    password:  "Rahma@Store2025!",
    role:      "store_admin",
    isActive:  true,
  });

  const adminISB = await User.create({
    firstName: "ISB",
    lastName:  "Samba",
    email:     "isbsambaba@gmail.com",
    phone:     "+221 77 345 67 89",
    password:  "ISBSamba@2025!",
    role:      "store_admin",
    isActive:  true,
  });
  console.log("🏪 4 admins boutique créés");

  // ── Client test ────────────────────────────────────────────────────────────
  const client = await User.create({
    firstName: "Test",
    lastName:  "Client",
    email:     "test@samba.sn",
    phone:     "77 123 45 67",
    password:  "password123",
    role:      "customer",
    isActive:  true,
  });
  console.log("👤 Client test créé :", client.email);

  // ── Boutiques ──────────────────────────────────────────────────────────────
  const store1 = await Store.create({
    name:        "Samba Ba — Pont Pharmacie",
    description: "Épicerie alimentaire, produits frais et secs",
    address:     "Pont Pharmacie, Dakar",
    latitude:    14.693425,
    longitude:   -17.447938,
    phone:       "+221 77 171 07 49",
    email:       "sambabapontpharmacie@gmail.com",
    adminId:     adminPont._id,
    status:      "active",
    deliveryRadius:   5,
    deliveryFee:      500,
    minOrderAmount:   2000,
  });

  const store2 = await Store.create({
    name:        "Samba Ba — Almadies 2",
    description: "Superette Almadies, livraison rapide",
    address:     "Almadies, Dakar",
    latitude:    14.735,
    longitude:   -17.510,
    phone:       "+221 77 171 07 49",
    email:       "sambabaalmadies@gmail.com",
    adminId:     adminAlmadies._id,
    status:      "active",
    deliveryRadius:   5,
    deliveryFee:      500,
    minOrderAmount:   2000,
  });

  const store3 = await Store.create({
    name:        "Rahmatoulah",
    description: "Épicerie de quartier, produits locaux",
    address:     "Pikine, Dakar",
    latitude:    14.745,
    longitude:   -17.390,
    phone:       "+221 77 234 56 78",
    email:       "rahmatoulah@gmail.com",
    adminId:     adminRahma._id,
    status:      "active",
    deliveryRadius:   3,
    deliveryFee:      300,
    minOrderAmount:   1500,
  });

  const store4 = await Store.create({
    name:        "ISB Samba Ba",
    description: "Grande surface alimentaire",
    address:     "Guédiawaye, Dakar",
    latitude:    14.778,
    longitude:   -17.392,
    phone:       "+221 77 345 67 89",
    email:       "isbsambaba@gmail.com",
    adminId:     adminISB._id,
    status:      "active",
    deliveryRadius:   7,
    deliveryFee:      700,
    minOrderAmount:   3000,
  });
  console.log("🏪 4 boutiques créées");

  // Lier les admins à leurs boutiques
  await User.findByIdAndUpdate(adminPont._id,     { storeId: store1._id });
  await User.findByIdAndUpdate(adminAlmadies._id, { storeId: store2._id });
  await User.findByIdAndUpdate(adminRahma._id,    { storeId: store3._id });
  await User.findByIdAndUpdate(adminISB._id,      { storeId: store4._id });

  // ── Catégories store1 ─────────────────────────────────────────────────────
  const cats1 = await Category.insertMany([
    { storeId: store1._id, name: "Riz & Céréales",     emoji: "🌾", displayOrder: 1 },
    { storeId: store1._id, name: "Huile & Condiments", emoji: "🫙", displayOrder: 2 },
    { storeId: store1._id, name: "Boissons",            emoji: "🧃", displayOrder: 3 },
    { storeId: store1._id, name: "Légumes & Fruits",    emoji: "🥦", displayOrder: 4 },
    { storeId: store1._id, name: "Viande & Poisson",    emoji: "🐟", displayOrder: 5 },
    { storeId: store1._id, name: "Produits Laitiers",   emoji: "🥛", displayOrder: 6 },
  ]);
  const [catRiz1, catHuile1, catBoisson1, catLegume1] = cats1;

  // ── Catégories store2 ─────────────────────────────────────────────────────
  const cats2 = await Category.insertMany([
    { storeId: store2._id, name: "Épicerie",          emoji: "🛒", displayOrder: 1 },
    { storeId: store2._id, name: "Légumes & Fruits",  emoji: "🥦", displayOrder: 2 },
    { storeId: store2._id, name: "Viande & Poisson",  emoji: "🥩", displayOrder: 3 },
    { storeId: store2._id, name: "Boissons",           emoji: "🧃", displayOrder: 4 },
    { storeId: store2._id, name: "Produits Laitiers",  emoji: "🥛", displayOrder: 5 },
  ]);
  const [catEpicerie2, catLegume2, catViande2, catBoisson2, catLait2] = cats2;

  // ── Catégories store3 ─────────────────────────────────────────────────────
  const cats3 = await Category.insertMany([
    { storeId: store3._id, name: "Épicerie",            emoji: "🛒", displayOrder: 1 },
    { storeId: store3._id, name: "Épices & Condiments", emoji: "🧂", displayOrder: 2 },
    { storeId: store3._id, name: "Légumes & Fruits",    emoji: "🥦", displayOrder: 3 },
    { storeId: store3._id, name: "Boissons",             emoji: "🧃", displayOrder: 4 },
  ]);
  const [catEpicerie3, catEpice3, catLegume3, catBoisson3] = cats3;

  // ── Catégories store4 ─────────────────────────────────────────────────────
  const cats4 = await Category.insertMany([
    { storeId: store4._id, name: "Épicerie",          emoji: "🛒", displayOrder: 1 },
    { storeId: store4._id, name: "Boissons",           emoji: "🧃", displayOrder: 2 },
    { storeId: store4._id, name: "Entretien maison",   emoji: "🧹", displayOrder: 3 },
    { storeId: store4._id, name: "Produits Laitiers",  emoji: "🥛", displayOrder: 4 },
  ]);
  const [catEpicerie4, catBoisson4, catEntretien4, catLait4] = cats4;

  console.log("📂 Catégories créées pour les 4 boutiques");

  // ── Produits store1 ────────────────────────────────────────────────────────
  await Product.insertMany([
    { storeId: store1._id, categoryId: catRiz1._id,     name: "Riz parfumé 25kg",       description: "Riz parfumé long grain de qualité", price: 18000, discountPrice: 16500, unit: "sac",      stock: 50 },
    { storeId: store1._id, categoryId: catRiz1._id,     name: "Riz brisé 50kg",          description: "Riz brisé sénégalais",              price: 22000,                      unit: "sac",      stock: 30 },
    { storeId: store1._id, categoryId: catHuile1._id,   name: "Huile végétale 5L",       description: "Huile de tournesol raffinée",       price: 6500,  discountPrice: 5800, unit: "bidon",    stock: 40 },
    { storeId: store1._id, categoryId: catHuile1._id,   name: "Huile d'arachide 2L",     description: "Huile d'arachide pure",             price: 3200,                       unit: "bouteille",stock: 25 },
    { storeId: store1._id, categoryId: catBoisson1._id, name: "Eau minérale 1,5L (x6)",  description: "Eau minérale naturelle",            price: 2400,                       unit: "pack",     stock: 60 },
    { storeId: store1._id, categoryId: catBoisson1._id, name: "Jus de Bissap 1L",        description: "Jus naturel de bissap sénégalais", price: 1500,                       unit: "bouteille",stock: 35 },
    { storeId: store1._id, categoryId: catLegume1._id,  name: "Tomates (1kg)",           description: "Tomates fraîches du jour",          price: 800,                        unit: "kg",       stock: 20 },
    { storeId: store1._id, categoryId: catLegume1._id,  name: "Oignons (5kg)",           description: "Oignons violets locaux",            price: 2500,                       unit: "sac",      stock: 45 },
  ]);
  console.log("📦 8 produits créés (store1)");

  // ── Produits store2 ────────────────────────────────────────────────────────
  await Product.insertMany([
    { storeId: store2._id, categoryId: catEpicerie2._id, name: "Riz Thai 5kg",           description: "Riz thaï parfumé importé",          price: 8500, discountPrice: 7800, unit: "sac",       stock: 25 },
    { storeId: store2._id, categoryId: catEpicerie2._id, name: "Huile d'olive 500ml",    description: "Huile vierge extra",                price: 6500,                      unit: "bouteille", stock: 15 },
    { storeId: store2._id, categoryId: catEpicerie2._id, name: "Pâtes penne 500g",       description: "Pâtes italiennes",                  price: 1500,                      unit: "paquet",    stock: 80 },
    { storeId: store2._id, categoryId: catLegume2._id,   name: "Avocat (kg)",            description: "Avocats bien mûrs",                 price: 2000,                      unit: "kg",        stock: 20 },
    { storeId: store2._id, categoryId: catLegume2._id,   name: "Poivrons tricolores",    description: "Poivrons rouges/jaunes/verts",      price: 2500,                      unit: "kg",        stock: 20 },
    { storeId: store2._id, categoryId: catViande2._id,   name: "Poulet entier",          description: "Poulet fermier frais",              price: 4500,                      unit: "kg",        stock: 15 },
    { storeId: store2._id, categoryId: catViande2._id,   name: "Tilapia frais",          description: "Poisson du jour",                   price: 3500,                      unit: "kg",        stock: 10 },
    { storeId: store2._id, categoryId: catBoisson2._id,  name: "Eau minérale 1,5L (x6)", description: "Eau minérale naturelle",            price: 2400,                      unit: "pack",      stock: 60 },
    { storeId: store2._id, categoryId: catBoisson2._id,  name: "Lipton Ice Tea 1,5L",    description: "Thé glacé citron",                  price: 1800,                      unit: "bouteille", stock: 40 },
    { storeId: store2._id, categoryId: catLait2._id,     name: "Lait frais 1L",          description: "Lait pasteurisé demi-écrémé",       price: 1200,                      unit: "bouteille", stock: 25 },
    { storeId: store2._id, categoryId: catLait2._id,     name: "Beurre 250g",            description: "Beurre doux pasteurisé",            price: 1800,                      unit: "plaquette", stock: 30 },
  ]);
  console.log("📦 11 produits créés (store2)");

  // ── Produits store3 ────────────────────────────────────────────────────────
  await Product.insertMany([
    { storeId: store3._id, categoryId: catEpicerie3._id, name: "Riz cassé 50kg",         description: "Sac de riz de première qualité",   price: 24000, discountPrice: 22000, unit: "sac",     stock: 10 },
    { storeId: store3._id, categoryId: catEpicerie3._id, name: "Mil en gros 5kg",        description: "Mil local décortiqué",              price: 2500,                       unit: "sac",     stock: 30 },
    { storeId: store3._id, categoryId: catEpicerie3._id, name: "Farine de blé 1kg",      description: "Farine T55 pour pâtisserie",        price: 1000,                       unit: "paquet",  stock: 100 },
    { storeId: store3._id, categoryId: catEpice3._id,    name: "Poivre noir 100g",       description: "Poivre finement moulu",             price: 1500,                       unit: "sachet",  stock: 80 },
    { storeId: store3._id, categoryId: catEpice3._id,    name: "Yett & Guedj",           description: "Mélange d'épices sénégalaises",     price: 800,                        unit: "sachet",  stock: 60 },
    { storeId: store3._id, categoryId: catEpice3._id,    name: "Piment rouge séché",     description: "Piment fort du Sénégal",            price: 600,                        unit: "sachet",  stock: 80 },
    { storeId: store3._id, categoryId: catLegume3._id,   name: "Gombo frais (kg)",       description: "Gombo tendre du marché",            price: 1200,                       unit: "kg",      stock: 40 },
    { storeId: store3._id, categoryId: catLegume3._id,   name: "Pastèque",               description: "Pastèque sucrée de saison",         price: 3000, discountPrice: 2500,  unit: "pièce",   stock: 10 },
    { storeId: store3._id, categoryId: catBoisson3._id,  name: "Eau minérale 5L",        description: "Grand format familial",             price: 1200,                       unit: "bouteille",stock: 80 },
    { storeId: store3._id, categoryId: catBoisson3._id,  name: "Kinkeliba séché",        description: "Tisane digestive locale",           price: 1000,                       unit: "sachet",  stock: 50 },
  ]);
  console.log("📦 10 produits créés (store3)");

  // ── Produits store4 ────────────────────────────────────────────────────────
  await Product.insertMany([
    { storeId: store4._id, categoryId: catEpicerie4._id,  name: "Riz Oncle Sam 25kg",    description: "Riz brisé qualité premium",         price: 13000, discountPrice: 12000, unit: "sac",      stock: 15 },
    { storeId: store4._id, categoryId: catEpicerie4._id,  name: "Huile végétale 10L",    description: "Bidon d'huile raffinée",            price: 10500,                       unit: "bidon",    stock: 20 },
    { storeId: store4._id, categoryId: catEpicerie4._id,  name: "Tomate concentrée 400g",description: "Concentré de tomates",              price: 1200,                        unit: "boîte",    stock: 80 },
    { storeId: store4._id, categoryId: catEpicerie4._id,  name: "Sardines en boîte",     description: "Sardines à l'huile",                price: 900,                         unit: "boîte",    stock: 100 },
    { storeId: store4._id, categoryId: catBoisson4._id,   name: "Bouye (pain de singe)", description: "Jus de baobab naturel",             price: 1800,                        unit: "bouteille",stock: 30 },
    { storeId: store4._id, categoryId: catBoisson4._id,   name: "Thé Lipton ×50",        description: "Sachets de thé noir",               price: 1500,                        unit: "boîte",    stock: 60 },
    { storeId: store4._id, categoryId: catEntretien4._id, name: "Lessive Omo 1kg",       description: "Lessive en poudre",                 price: 3500,                        unit: "paquet",   stock: 40 },
    { storeId: store4._id, categoryId: catEntretien4._id, name: "Javel 1L",              description: "Eau de javel multi-surfaces",       price: 800,                         unit: "bouteille",stock: 60 },
    { storeId: store4._id, categoryId: catLait4._id,      name: "Lait Socolait 500g",    description: "Lait en poudre local",              price: 2800,                        unit: "boîte",    stock: 35 },
    { storeId: store4._id, categoryId: catLait4._id,      name: "Yaourt brassé 1kg",     description: "Yaourt à boire",                    price: 2500,                        unit: "pot",      stock: 20 },
  ]);
  console.log("📦 10 produits créés (store4)");

  // ── Résumé ─────────────────────────────────────────────────────────────────
  console.log("\n✅ SEED TERMINÉ — Comptes de test :");
  console.log("─────────────────────────────────────────");
  console.log("👑 Super Admin   : superadmin@samba.sn              / Samba@Super2025!");
  console.log("🏪 Admin store1  : sambabapontpharmacie@gmail.com  / SambaPont@2025!");
  console.log("🏪 Admin store2  : sambabaalmadies@gmail.com       / SambaAlmadies@2025!");
  console.log("🏪 Admin store3  : rahmatoulah@gmail.com           / Rahma@Store2025!");
  console.log("🏪 Admin store4  : isbsambaba@gmail.com            / ISBSamba@2025!");
  console.log("👤 Client test   : test@samba.sn                   / password123");
  console.log("─────────────────────────────────────────");
  console.log(`\n🏪 Store ID 1 : ${store1._id}`);
  console.log(`📂 Category ID  : ${catRiz1._id}`);
  console.log("\n💡 Copiez ces IDs dans les variables Postman si besoin");

  await mongoose.disconnect();
  console.log("\n🔌 Déconnecté de MongoDB");
}

seed().catch((err) => {
  console.error("❌ Erreur seed :", err.message);
  process.exit(1);
});
