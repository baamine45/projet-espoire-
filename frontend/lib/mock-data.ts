import type { Store, Product, Category } from "./types";

// ─── Boutiques ────────────────────────────────────────────────────────────────
export const mockStores: Store[] = [
  {
    id: "store-1",
    name: "Supérette Samba Ba — Pont Pharmacie",
    description: "Votre supérette de proximité à Keur Massar. Produits frais, épicerie et boissons.",
    address: "À côté du pont, devant la pharmacie, Keur Massar",
    latitude: 14.7645,
    longitude: -17.3785,
    phone: "+221 77 171 07 49",
    email: "sambabapontpharmacie@gmail.com",
    status: "active",
    operatingHours: {
      monday:    { open: "07:00", close: "21:00" },
      tuesday:   { open: "07:00", close: "21:00" },
      wednesday: { open: "07:00", close: "21:00" },
      thursday:  { open: "07:00", close: "21:00" },
      friday:    { open: "07:00", close: "21:00" },
      saturday:  { open: "08:00", close: "20:00" },
      sunday:    { open: "09:00", close: "18:00" },
    },
    deliveryRadius: 5,
    deliveryFee: 500,
    minOrderAmount: 2000,
    rating: 4.8,
    reviewCount: 124,
    deliveryTime: "15-25 min",
    isOpen: true,
    adminId: "admin-1",
    createdAt: "2024-01-01",
    topCategories: [
      { emoji: "🥦", name: "Fruits & Légumes" },
      { emoji: "🛒", name: "Épicerie" },
      { emoji: "🧃", name: "Boissons" },
      { emoji: "🍞", name: "Boulangerie" },
    ],
  },
  {
    id: "store-2",
    name: "Supérette Samba Ba — Almadies 2",
    description: "Large choix de produits frais, importés et locaux. Livraison rapide aux Almadies.",
    address: "Almadies 2, Dakar",
    latitude: 14.7456,
    longitude: -17.5123,
    phone: "+221 77 171 07 49",
    email: "sambabaalmadies@gmail.com",
    status: "active",
    operatingHours: {
      monday:    { open: "07:00", close: "22:00" },
      tuesday:   { open: "07:00", close: "22:00" },
      wednesday: { open: "07:00", close: "22:00" },
      thursday:  { open: "07:00", close: "22:00" },
      friday:    { open: "07:00", close: "22:00" },
      saturday:  { open: "08:00", close: "21:00" },
      sunday:    { open: "09:00", close: "19:00" },
    },
    deliveryRadius: 4,
    deliveryFee: 500,
    minOrderAmount: 2000,
    rating: 4.7,
    reviewCount: 89,
    deliveryTime: "20-35 min",
    isOpen: true,
    adminId: "admin-2",
    createdAt: "2024-02-01",
    topCategories: [
      { emoji: "🥩", name: "Viande & Poisson" },
      { emoji: "🥛", name: "Produits laitiers" },
      { emoji: "🛒", name: "Épicerie" },
      { emoji: "❄️", name: "Surgelés" },
    ],
  },
  {
    id: "store-3",
    name: "Supérette Rahmatoulah",
    description: "Votre partenaire du quotidien. Produits frais, épices et condiments à prix imbattables.",
    address: "Devant la Gendarmerie, Keur Massar",
    latitude: 14.7612,
    longitude: -17.3801,
    phone: "+221 70 320 44 94",
    email: "rahmatoulah@gmail.com",
    status: "active",
    operatingHours: {
      monday:    { open: "06:30", close: "22:00" },
      tuesday:   { open: "06:30", close: "22:00" },
      wednesday: { open: "06:30", close: "22:00" },
      thursday:  { open: "06:30", close: "22:00" },
      friday:    { open: "06:30", close: "22:00" },
      saturday:  { open: "07:00", close: "21:00" },
      sunday:    { open: "08:00", close: "19:00" },
    },
    deliveryRadius: 3,
    deliveryFee: 400,
    minOrderAmount: 1500,
    rating: 4.9,
    reviewCount: 67,
    deliveryTime: "10-20 min",
    isOpen: true,
    adminId: "admin-3",
    createdAt: "2024-01-15",
    topCategories: [
      { emoji: "🥦", name: "Fruits & Légumes" },
      { emoji: "🧂", name: "Épices & Condiments" },
      { emoji: "🧃", name: "Boissons" },
      { emoji: "🧴", name: "Hygiène" },
    ],
  },
  {
    id: "store-4",
    name: "Supérette ISB Samba Ba",
    description: "La supérette ISB sur la route de Tivaouane Peulh. Stock complet et livraison rapide.",
    address: "Route du Tivaouane Peulh, devant l'église",
    latitude: 14.7890,
    longitude: -17.3601,
    phone: "+221 70 320 44 94",
    email: "isbsambaba@gmail.com",
    status: "active",
    operatingHours: {
      monday:    { open: "07:00", close: "21:00" },
      tuesday:   { open: "07:00", close: "21:00" },
      wednesday: { open: "07:00", close: "21:00" },
      thursday:  { open: "07:00", close: "21:00" },
      friday:    { open: "07:00", close: "21:00" },
      saturday:  { open: "08:00", close: "20:00" },
      sunday:    { open: "09:00", close: "17:00" },
    },
    deliveryRadius: 5,
    deliveryFee: 600,
    minOrderAmount: 2500,
    rating: 4.6,
    reviewCount: 42,
    deliveryTime: "25-40 min",
    isOpen: true,
    adminId: "admin-4",
    createdAt: "2024-03-01",
    topCategories: [
      { emoji: "🛒", name: "Épicerie" },
      { emoji: "🍞", name: "Boulangerie" },
      { emoji: "🥛", name: "Produits laitiers" },
      { emoji: "🧹", name: "Entretien maison" },
    ],
  },
];

// ─── Catégories ───────────────────────────────────────────────────────────────
export const mockCategories: Category[] = [
  // Store-1 — Keur Massar pont
  { id: "s1-cat-1", storeId: "store-1", name: "Fruits & Légumes",    emoji: "🥦", displayOrder: 1, isActive: true },
  { id: "s1-cat-2", storeId: "store-1", name: "Boulangerie",         emoji: "🍞", displayOrder: 2, isActive: true },
  { id: "s1-cat-3", storeId: "store-1", name: "Lait & Produits laitiers", emoji: "🥛", displayOrder: 3, isActive: true },
  { id: "s1-cat-4", storeId: "store-1", name: "Viande & Poisson",    emoji: "🥩", displayOrder: 4, isActive: true },
  { id: "s1-cat-5", storeId: "store-1", name: "Épicerie",            emoji: "🛒", displayOrder: 5, isActive: true },
  { id: "s1-cat-6", storeId: "store-1", name: "Boissons",            emoji: "🧃", displayOrder: 6, isActive: true },
  { id: "s1-cat-7", storeId: "store-1", name: "Hygiène",             emoji: "🧴", displayOrder: 7, isActive: true },
  { id: "s1-cat-8", storeId: "store-1", name: "Surgelés",            emoji: "❄️", displayOrder: 8, isActive: true },

  // Store-2 — Almadies 2
  { id: "s2-cat-1", storeId: "store-2", name: "Fruits & Légumes",    emoji: "🥦", displayOrder: 1, isActive: true },
  { id: "s2-cat-2", storeId: "store-2", name: "Viande & Poisson",    emoji: "🥩", displayOrder: 2, isActive: true },
  { id: "s2-cat-3", storeId: "store-2", name: "Produits laitiers",   emoji: "🥛", displayOrder: 3, isActive: true },
  { id: "s2-cat-4", storeId: "store-2", name: "Épicerie",            emoji: "🛒", displayOrder: 4, isActive: true },
  { id: "s2-cat-5", storeId: "store-2", name: "Boissons",            emoji: "🧃", displayOrder: 5, isActive: true },
  { id: "s2-cat-6", storeId: "store-2", name: "Surgelés",            emoji: "❄️", displayOrder: 6, isActive: true },
  { id: "s2-cat-7", storeId: "store-2", name: "Hygiène & Beauté",    emoji: "🧴", displayOrder: 7, isActive: true },
  { id: "s2-cat-8", storeId: "store-2", name: "Produits importés",   emoji: "🌍", displayOrder: 8, isActive: true },

  // Store-3 — Rahmatoulah
  { id: "s3-cat-1", storeId: "store-3", name: "Fruits & Légumes",    emoji: "🥦", displayOrder: 1, isActive: true },
  { id: "s3-cat-2", storeId: "store-3", name: "Épices & Condiments", emoji: "🧂", displayOrder: 2, isActive: true },
  { id: "s3-cat-3", storeId: "store-3", name: "Épicerie",            emoji: "🛒", displayOrder: 3, isActive: true },
  { id: "s3-cat-4", storeId: "store-3", name: "Boissons",            emoji: "🧃", displayOrder: 4, isActive: true },
  { id: "s3-cat-5", storeId: "store-3", name: "Hygiène",             emoji: "🧴", displayOrder: 5, isActive: true },
  { id: "s3-cat-6", storeId: "store-3", name: "Lait & Produits laitiers", emoji: "🥛", displayOrder: 6, isActive: true },
  { id: "s3-cat-7", storeId: "store-3", name: "Boulangerie",         emoji: "🍞", displayOrder: 7, isActive: true },
  { id: "s3-cat-8", storeId: "store-3", name: "Entretien maison",    emoji: "🧹", displayOrder: 8, isActive: true },

  // Store-4 — ISB Tivaouane Peulh
  { id: "s4-cat-1", storeId: "store-4", name: "Épicerie",            emoji: "🛒", displayOrder: 1, isActive: true },
  { id: "s4-cat-2", storeId: "store-4", name: "Boulangerie",         emoji: "🍞", displayOrder: 2, isActive: true },
  { id: "s4-cat-3", storeId: "store-4", name: "Produits laitiers",   emoji: "🥛", displayOrder: 3, isActive: true },
  { id: "s4-cat-4", storeId: "store-4", name: "Entretien maison",    emoji: "🧹", displayOrder: 4, isActive: true },
  { id: "s4-cat-5", storeId: "store-4", name: "Fruits & Légumes",    emoji: "🥦", displayOrder: 5, isActive: true },
  { id: "s4-cat-6", storeId: "store-4", name: "Boissons",            emoji: "🧃", displayOrder: 6, isActive: true },
  { id: "s4-cat-7", storeId: "store-4", name: "Viande & Poisson",    emoji: "🥩", displayOrder: 7, isActive: true },
  { id: "s4-cat-8", storeId: "store-4", name: "Hygiène",             emoji: "🧴", displayOrder: 8, isActive: true },
];

// ─── Produits ─────────────────────────────────────────────────────────────────
function p(
  id: string, storeId: string, categoryId: string, categoryName: string,
  name: string, description: string, price: number,
  stock: number, unit: string, rating: number, reviewCount: number,
  discountPrice?: number
): Product {
  return { id, storeId, categoryId, categoryName, name, description, price, discountPrice,
    images: [], stock, unit, isActive: true, rating, reviewCount, createdAt: "2024-01-01" };
}

export const mockProducts: Product[] = [
  // ── Store-1 — Fruits & Légumes ─────────────────────────────────────────────
  p("s1-p01","store-1","s1-cat-1","Fruits & Légumes","Tomates fraîches","Tomates locales fraîches",1000,50,"kg",4.5,18),
  p("s1-p02","store-1","s1-cat-1","Fruits & Légumes","Oignons","Oignons locaux",800,100,"kg",4.3,12),
  p("s1-p03","store-1","s1-cat-1","Fruits & Légumes","Bananes","Bananes mûres",1500,30,"régime",4.7,25,1200),
  p("s1-p04","store-1","s1-cat-1","Fruits & Légumes","Carottes","Carottes fraîches",600,80,"kg",4.4,9),
  p("s1-p05","store-1","s1-cat-1","Fruits & Légumes","Mangues","Mangues sucrées de saison",2000,25,"kg",4.9,38,1700),
  // Store-1 — Épicerie
  p("s1-p06","store-1","s1-cat-5","Épicerie","Riz Brisé 25kg","Sac de riz brisé qualité supérieure",12500,20,"sac",4.8,45,11000),
  p("s1-p07","store-1","s1-cat-5","Épicerie","Huile Végétale 5L","Huile de cuisine raffinée",5500,35,"bidon",4.6,32),
  p("s1-p08","store-1","s1-cat-5","Épicerie","Sucre 5kg","Sucre blanc cristallisé",3500,60,"sac",4.5,20),
  p("s1-p09","store-1","s1-cat-5","Épicerie","Pâtes alimentaires 1kg","Spaghetti qualité premium",1200,150,"paquet",4.4,28),
  p("s1-p10","store-1","s1-cat-5","Épicerie","Cube Maggi ×40","Cubes aromatiques",600,200,"boîte",4.7,55),
  // Store-1 — Boissons
  p("s1-p11","store-1","s1-cat-6","Boissons","Eau minérale 1.5L","Eau minérale naturelle",500,200,"bouteille",4.9,60),
  p("s1-p12","store-1","s1-cat-6","Boissons","Jus de bissap 1L","Jus de bissap naturel",1500,40,"bouteille",4.7,35,1200),
  p("s1-p13","store-1","s1-cat-6","Boissons","Coca-Cola 2L","Boisson gazeuse",1800,80,"bouteille",4.5,22),
  p("s1-p14","store-1","s1-cat-6","Boissons","Tanguy Orange 33cl","Jus en canette",600,120,"canette",4.3,15),
  // Store-1 — Lait
  p("s1-p15","store-1","s1-cat-3","Lait & Produits laitiers","Lait en poudre 400g","Lait entier en poudre",3200,45,"boîte",4.6,30),
  p("s1-p16","store-1","s1-cat-3","Lait & Produits laitiers","Yaourt nature 4x125g","Yaourt brassé nature",1800,25,"pack",4.4,15),
  p("s1-p17","store-1","s1-cat-3","Lait & Produits laitiers","Lait concentré sucré","Nestlé condensé",950,60,"boîte",4.7,40),
  // Store-1 — Boulangerie
  p("s1-p18","store-1","s1-cat-2","Boulangerie","Pain de mie complet","Pain de mie artisanal",1500,20,"pièce",4.8,40),
  p("s1-p19","store-1","s1-cat-2","Boulangerie","Baguette tradition","Baguette fraîche du matin",250,50,"pièce",4.9,55),
  p("s1-p20","store-1","s1-cat-2","Boulangerie","Croissant beurre","Croissant feuilleté",400,30,"pièce",4.6,28),
  // Store-1 — Hygiène
  p("s1-p21","store-1","s1-cat-7","Hygiène","Savon Lux ×6","Pack de savons parfumés",2500,40,"pack",4.5,18),
  p("s1-p22","store-1","s1-cat-7","Hygiène","Shampoing Elsève 200ml","Shampoing fortifiant",3200,25,"flacon",4.6,22,2800),
  p("s1-p23","store-1","s1-cat-7","Hygiène","Dentifrice Colgate 75ml","Dentifrice anti-caries",1200,60,"tube",4.7,35),

  // ── Store-2 — Almadies 2 ──────────────────────────────────────────────────
  // Fruits & Légumes
  p("s2-p01","store-2","s2-cat-1","Fruits & Légumes","Avocat","Avocats bien mûrs",2000,20,"kg",4.8,22),
  p("s2-p02","store-2","s2-cat-1","Fruits & Légumes","Tomates cerises","Tomates cerises importées",3500,15,"barquette",4.6,14,3000),
  p("s2-p03","store-2","s2-cat-1","Fruits & Légumes","Citrons","Citrons verts frais",800,50,"kg",4.5,18),
  p("s2-p04","store-2","s2-cat-1","Fruits & Légumes","Poivrons tricolores","Poivrons rouges/jaunes/verts",2500,20,"kg",4.7,12),
  // Viande & Poisson
  p("s2-p05","store-2","s2-cat-2","Viande & Poisson","Poulet entier","Poulet fermier frais",4500,15,"kg",4.9,30),
  p("s2-p06","store-2","s2-cat-2","Viande & Poisson","Tilapia frais","Poisson du jour",3500,10,"kg",4.8,25),
  p("s2-p07","store-2","s2-cat-2","Viande & Poisson","Bœuf haché","Viande fraîche hachée",5000,12,"kg",4.7,18),
  // Produits laitiers
  p("s2-p08","store-2","s2-cat-3","Produits laitiers","Fromage blanc 500g","Fromage frais local",2800,20,"pot",4.5,12),
  p("s2-p09","store-2","s2-cat-3","Produits laitiers","Beurre 250g","Beurre doux pasteurisé",1800,30,"plaquette",4.6,20),
  p("s2-p10","store-2","s2-cat-3","Produits laitiers","Lait frais 1L","Lait pasteurisé demi-écrémé",1200,25,"bouteille",4.7,28),
  // Épicerie
  p("s2-p11","store-2","s2-cat-4","Épicerie","Riz parfumé Thai 5kg","Riz thaï importé",8500,25,"sac",4.8,35,7800),
  p("s2-p12","store-2","s2-cat-4","Épicerie","Huile d'olive 500ml","Huile vierge extra",6500,15,"bouteille",4.9,20),
  p("s2-p13","store-2","s2-cat-4","Épicerie","Pâtes penne 500g","Pâtes italiennes",1500,80,"paquet",4.5,22),
  // Boissons
  p("s2-p14","store-2","s2-cat-5","Boissons","Lipton Ice Tea 1.5L","Thé glacé citron",1800,60,"bouteille",4.4,18),
  p("s2-p15","store-2","s2-cat-5","Boissons","Red Bull 250ml","Boisson énergisante",2500,40,"canette",4.5,25),
  p("s2-p16","store-2","s2-cat-5","Boissons","Eau de coco naturelle","Eau de coco fraîche",2000,30,"bouteille",4.8,30,1700),
  // Surgelés
  p("s2-p17","store-2","s2-cat-6","Surgelés","Pizza Margherita","Pizza surgelée 4 fromages",5500,20,"pièce",4.5,15),
  p("s2-p18","store-2","s2-cat-6","Surgelés","Frites surgelées 1kg","Frites de pommes de terre",3500,25,"sachet",4.4,20),
  // Produits importés
  p("s2-p19","store-2","s2-cat-8","Produits importés","Nutella 400g","Pâte à tartiner noisettes",7500,15,"pot",4.9,45,6800),
  p("s2-p20","store-2","s2-cat-8","Produits importés","Cornflakes Kellogg's","Céréales du matin 500g",4500,20,"boîte",4.6,18),

  // ── Store-3 — Rahmatoulah ─────────────────────────────────────────────────
  // Fruits & Légumes
  p("s3-p01","store-3","s3-cat-1","Fruits & Légumes","Gombo frais","Gombo tendre du marché",1200,40,"kg",4.8,20),
  p("s3-p02","store-3","s3-cat-1","Fruits & Légumes","Aubergines","Aubergines violettes fraîches",900,35,"kg",4.5,14),
  p("s3-p03","store-3","s3-cat-1","Fruits & Légumes","Patates douces","Patates douces locales",700,60,"kg",4.6,18),
  p("s3-p04","store-3","s3-cat-1","Fruits & Légumes","Pastèque","Pastèque sucrée de saison",3000,10,"pièce",4.9,35,2500),
  // Épices & Condiments
  p("s3-p05","store-3","s3-cat-2","Épices & Condiments","Poivre noir moulu 100g","Poivre finement moulu",1500,80,"sachet",4.7,25),
  p("s3-p06","store-3","s3-cat-2","Épices & Condiments","Safou (nettetou)","Condiment local fermenté",500,100,"sachet",4.9,60),
  p("s3-p07","store-3","s3-cat-2","Épices & Condiments","Yett & Guedj","Mélange d'épices sénégalaises",800,60,"sachet",4.8,45),
  p("s3-p08","store-3","s3-cat-2","Épices & Condiments","Piment rouge séché","Piment fort du Sénégal",600,80,"sachet",4.7,38),
  // Épicerie
  p("s3-p09","store-3","s3-cat-3","Épicerie","Riz cassé 50kg","Sac de riz de première qualité",24000,10,"sac",4.8,28,22000),
  p("s3-p10","store-3","s3-cat-3","Épicerie","Mil en gros 5kg","Mil local décortiqué",2500,30,"sac",4.7,20),
  p("s3-p11","store-3","s3-cat-3","Épicerie","Farine de blé 1kg","Farine T55 pour pâtisserie",1000,100,"paquet",4.5,22),
  p("s3-p12","store-3","s3-cat-3","Épicerie","Savon de Marseille 400g","Savon naturel multi-usage",1200,60,"pièce",4.8,35),
  // Boissons
  p("s3-p13","store-3","s3-cat-4","Boissons","Lait de soja 1L","Boisson végétale naturelle",2000,25,"bouteille",4.5,14),
  p("s3-p14","store-3","s3-cat-4","Boissons","Kinkeliba séché","Tisane digestive locale",1000,50,"sachet",4.9,50),
  p("s3-p15","store-3","s3-cat-4","Boissons","Eau minérale 5L","Grand format familial",1200,80,"bouteille",4.8,42),
  // Hygiène
  p("s3-p16","store-3","s3-cat-5","Hygiène","Gel douche Dettol 250ml","Gel antibactérien",2500,30,"flacon",4.7,20),
  p("s3-p17","store-3","s3-cat-5","Hygiène","Savon karité","Savon au beurre de karité",1500,50,"pièce",4.8,32),
  // Boulangerie
  p("s3-p18","store-3","s3-cat-7","Boulangerie","Tapalapa","Pain traditionnel sénégalais",350,40,"pièce",5.0,80),
  p("s3-p19","store-3","s3-cat-7","Boulangerie","Pain sucré","Petit pain brioché",200,60,"pièce",4.7,45),

  // ── Store-4 — ISB Tivaouane Peulh ─────────────────────────────────────────
  // Épicerie
  p("s4-p01","store-4","s4-cat-1","Épicerie","Riz Oncle Sam 25kg","Riz brisé qualité premium",13000,15,"sac",4.7,30,12000),
  p("s4-p02","store-4","s4-cat-1","Épicerie","Huile Végétale 10L","Bidon d'huile raffinée",10500,20,"bidon",4.6,25),
  p("s4-p03","store-4","s4-cat-1","Épicerie","Tomate concentrée 400g","Concentré de tomates",1200,80,"boîte",4.5,20),
  p("s4-p04","store-4","s4-cat-1","Épicerie","Lentilles 1kg","Lentilles sèches",1500,60,"paquet",4.4,15),
  p("s4-p05","store-4","s4-cat-1","Épicerie","Sardines en boîte","Sardines à l'huile",900,100,"boîte",4.6,35),
  // Boulangerie
  p("s4-p06","store-4","s4-cat-2","Boulangerie","Pain de mie 500g","Mie souple tranchée",1200,30,"paquet",4.5,22),
  p("s4-p07","store-4","s4-cat-2","Boulangerie","Biscottes ×30","Biscottes croustillantes",2200,25,"boîte",4.4,12),
  p("s4-p08","store-4","s4-cat-2","Boulangerie","Gâteau moelleux","Gâteau fait maison",3500,10,"pièce",4.8,18),
  // Produits laitiers
  p("s4-p09","store-4","s4-cat-3","Produits laitiers","Lait Socolait 500g","Lait en poudre local",2800,35,"boîte",4.6,28),
  p("s4-p10","store-4","s4-cat-3","Produits laitiers","Yaourt brassé 1kg","Yaourt à boire",2500,20,"pot",4.5,15),
  // Entretien maison
  p("s4-p11","store-4","s4-cat-4","Entretien maison","Lessive Omo 1kg","Lessive en poudre",3500,40,"paquet",4.7,30),
  p("s4-p12","store-4","s4-cat-4","Entretien maison","Javel 1L","Eau de javel multi-surfaces",800,60,"bouteille",4.5,18),
  p("s4-p13","store-4","s4-cat-4","Entretien maison","Liquide vaisselle 500ml","Produit dégraissant",1200,50,"flacon",4.6,22),
  p("s4-p14","store-4","s4-cat-4","Entretien maison","Balai serpillère","Balai frange avec seau",8500,12,"pièce",4.4,8,7500),
  // Fruits & Légumes
  p("s4-p15","store-4","s4-cat-5","Fruits & Légumes","Niébé (haricot)","Haricots secs locaux",1500,70,"kg",4.7,25),
  p("s4-p16","store-4","s4-cat-5","Fruits & Légumes","Pommes de terre","Pommes de terre fraîches",1200,50,"kg",4.5,20),
  // Boissons
  p("s4-p17","store-4","s4-cat-6","Boissons","Bouye (pain de singe)","Jus de baobab naturel",1800,30,"bouteille",4.9,50),
  p("s4-p18","store-4","s4-cat-6","Boissons","Thé Lipton ×50","Sachets de thé noir",1500,60,"boîte",4.6,18),
  p("s4-p19","store-4","s4-cat-6","Boissons","Jus de tamarin","Boisson rafraîchissante locale",1000,40,"bouteille",4.8,35,800),
];
