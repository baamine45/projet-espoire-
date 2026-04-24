// Photos Unsplash pour chaque produit (par ID produit)
// Format : https://images.unsplash.com/photo-{id}?auto=format&fit=crop&w=400&h=300&q=80

const U = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=400&h=300&q=80`;

// ─── Images par catégorie (fallback) ──────────────────────────────────────────
export const CATEGORY_IMAGES: Record<string, string> = {
  "Fruits & Légumes":       U("1610832958596-5b39024a1e6b"), // corbeille fruits légumes
  "Boulangerie":             U("1509440159596-0249088772ff"), // pain
  "Lait & Produits laitiers": U("1550583724-aa6fd8c02bbb"), // lait
  "Produits laitiers":       U("1550583724-aa6fd8c02bbb"),
  "Viande & Poisson":        U("1598103442097-af93d36d0f1c"), // poulet
  "Épicerie":                U("1542838132-92b423e372e2"), // épicerie
  "Boissons":                U("1548839140-29a749e1cf4d"), // bouteilles d'eau
  "Hygiène":                 U("1571019613454-1cb2f99b2d8b"), // savon
  "Hygiène & Beauté":        U("1571019613454-1cb2f99b2d8b"),
  "Surgelés":                U("1565299624946-b28f40a0ae38"), // pizza surgelée
  "Épices & Condiments":     U("1532336414038-cf19250c5757"), // épices
  "Entretien maison":        U("1556909172-54557c7e4fb7"), // produits ménagers
  "Produits importés":       U("1534802046520-1d7d0df8a0c1"), // nutella
};

// ─── Images spécifiques par produit ───────────────────────────────────────────
export const PRODUCT_IMAGES: Record<string, string> = {
  // ── Store 1 — Fruits & Légumes ───────────────────────────────────────────
  "s1-p01": U("1546470427-e26264be0b0d"),   // Tomates fraîches
  "s1-p02": U("1618512849879-2c836e6f7a91"), // Oignons
  "s1-p03": U("1571771894821-ce9b6c11b08e"), // Bananes
  "s1-p04": U("1598170845058-32b9d6a5da37"), // Carottes
  "s1-p05": U("1553279768-865429fa0078"),    // Mangues
  // ── Store 1 — Épicerie ────────────────────────────────────────────────────
  "s1-p06": U("1536304929831-ee1ca9d44906"), // Riz Brisé 25kg
  "s1-p07": U("1474979266404-7f0e6cf03b26"), // Huile Végétale 5L
  "s1-p08": U("1558961363-fa8fdf82db35"),    // Sucre 5kg
  "s1-p09": U("1551462147-37885acc282a"),    // Pâtes alimentaires
  "s1-p10": U("1567620905732-2d1ec7ab7445"), // Cube Maggi
  // ── Store 1 — Boissons ────────────────────────────────────────────────────
  "s1-p11": U("1548839140-29a749e1cf4d"),    // Eau minérale 1.5L
  "s1-p12": U("1600271886742-f049cd451bba"), // Jus de bissap
  "s1-p13": U("1554866585-cd94860890b7"),    // Coca-Cola
  "s1-p14": U("1622483831379-a388b83c3eca"), // Tanguy Orange
  // ── Store 1 — Lait ────────────────────────────────────────────────────────
  "s1-p15": U("1550583724-aa6fd8c02bbb"),    // Lait en poudre
  "s1-p16": U("1488477181-45b68c0d1734"),    // Yaourt nature
  "s1-p17": U("1566478989979-a191dn07a3f9"), // Lait concentré
  // ── Store 1 — Boulangerie ─────────────────────────────────────────────────
  "s1-p18": U("1509440159596-0249088772ff"), // Pain de mie complet
  "s1-p19": U("1586444248902-2f64eddc13df"), // Baguette tradition
  "s1-p20": U("1555507036-ab794f4a0b74"),    // Croissant beurre
  // ── Store 1 — Hygiène ─────────────────────────────────────────────────────
  "s1-p21": U("1571019613454-1cb2f99b2d8b"), // Savon Lux
  "s1-p22": U("1576426863848-c21f53c60b19"), // Shampoing Elsève
  "s1-p23": U("1609840114035-3c981b782dfe"), // Dentifrice Colgate

  // ── Store 2 — Fruits & Légumes ───────────────────────────────────────────
  "s2-p01": U("1601039641847-7857b994d704"), // Avocat
  "s2-p02": U("1561136594-7f932cbe8657"),    // Tomates cerises
  "s2-p03": U("1590502593747-42a996133562"), // Citrons
  "s2-p04": U("1556909114-f6e7ad7d3136"),    // Poivrons tricolores
  // ── Store 2 — Viande & Poisson ────────────────────────────────────────────
  "s2-p05": U("1598103442097-af93d36d0f1c"), // Poulet entier
  "s2-p06": U("1544551763-77ef2d0cfc6c"),    // Tilapia frais
  "s2-p07": U("1602273660127-a0000560a934"), // Bœuf haché
  // ── Store 2 — Produits laitiers ───────────────────────────────────────────
  "s2-p08": U("1486297678162-eb2a19b0a32d"), // Fromage blanc
  "s2-p09": U("1598532163257-ae3c6b2524b6"), // Beurre 250g
  "s2-p10": U("1550583724-aa6fd8c02bbb"),    // Lait frais 1L
  // ── Store 2 — Épicerie ────────────────────────────────────────────────────
  "s2-p11": U("1536304929831-ee1ca9d44906"), // Riz parfumé Thai
  "s2-p12": U("1474979266404-7f0e6cf03b26"), // Huile d'olive
  "s2-p13": U("1551462147-37885acc282a"),    // Pâtes penne
  // ── Store 2 — Boissons ────────────────────────────────────────────────────
  "s2-p14": U("1556679343-4fc3c023e31c"),    // Lipton Ice Tea
  "s2-p15": U("1527960471264-932f39eb5846"), // Red Bull
  "s2-p16": U("1610484826967-09c5720778c7"), // Eau de coco
  // ── Store 2 — Surgelés ────────────────────────────────────────────────────
  "s2-p17": U("1565299624946-b28f40a0ae38"), // Pizza Margherita
  "s2-p18": U("1630431341973-02e1b662ec35"), // Frites surgelées
  // ── Store 2 — Produits importés ───────────────────────────────────────────
  "s2-p19": U("1534802046520-1d7d0df8a0c1"), // Nutella 400g
  "s2-p20": U("1494597564530-19f15a24a1c0"), // Cornflakes Kellogg's

  // ── Store 3 — Fruits & Légumes ───────────────────────────────────────────
  "s3-p01": U("1591377879834-cd5a04e63cca"), // Gombo frais
  "s3-p02": U("1569565173293-9ef028be64e4"), // Aubergines
  "s3-p03": U("1589927986089-35812378533a"), // Patates douces
  "s3-p04": U("1587049693966-e8a20d3fe5a8"), // Pastèque
  // ── Store 3 — Épices & Condiments ────────────────────────────────────────
  "s3-p05": U("1506802913710-d4b8b4c20a79"), // Poivre noir moulu
  "s3-p06": U("1532336414038-cf19250c5757"), // Safou (nettetou)
  "s3-p07": U("1532336414038-cf19250c5757"), // Yett & Guedj
  "s3-p08": U("1583119022894-919a68a3d0e3"), // Piment rouge séché
  // ── Store 3 — Épicerie ────────────────────────────────────────────────────
  "s3-p09": U("1536304929831-ee1ca9d44906"), // Riz cassé 50kg
  "s3-p10": U("1580852300654-03c803a14e24"), // Mil en gros 5kg
  "s3-p11": U("1574323347407-f5e1ad6d020b"), // Farine de blé
  "s3-p12": U("1608248543803-ba4f8c70ae0b"), // Savon de Marseille
  // ── Store 3 — Boissons ────────────────────────────────────────────────────
  "s3-p13": U("1550583724-aa6fd8c02bbb"),    // Lait de soja
  "s3-p14": U("1564890369478-c89ca6d9cde9"), // Kinkeliba séché
  "s3-p15": U("1548839140-29a749e1cf4d"),    // Eau minérale 5L
  // ── Store 3 — Hygiène ─────────────────────────────────────────────────────
  "s3-p16": U("1624454002412-a1d3a5b5c9b1"), // Gel douche Dettol
  "s3-p17": U("1608248543803-ba4f8c70ae0b"), // Savon karité
  // ── Store 3 — Boulangerie ─────────────────────────────────────────────────
  "s3-p18": U("1509440159596-0249088772ff"), // Tapalapa
  "s3-p19": U("1555507036-ab794f4a0b74"),    // Pain sucré

  // ── Store 4 — Épicerie ────────────────────────────────────────────────────
  "s4-p01": U("1536304929831-ee1ca9d44906"), // Riz Oncle Sam
  "s4-p02": U("1474979266404-7f0e6cf03b26"), // Huile Végétale 10L
  "s4-p03": U("1611688093599-e7e82a7f6b10"), // Tomate concentrée
  "s4-p04": U("1612257998531-b432a0b9fa1a"), // Lentilles
  "s4-p05": U("1544551763-77ef2d0cfc6c"),    // Sardines en boîte
  // ── Store 4 — Boulangerie ─────────────────────────────────────────────────
  "s4-p06": U("1509440159596-0249088772ff"), // Pain de mie 500g
  "s4-p07": U("1620374645310-59e11b36f90b"), // Biscottes
  "s4-p08": U("1578985545062-69928b1d9587"), // Gâteau moelleux
  // ── Store 4 — Produits laitiers ───────────────────────────────────────────
  "s4-p09": U("1550583724-aa6fd8c02bbb"),    // Lait Socolait
  "s4-p10": U("1488477181-45b68c0d1734"),    // Yaourt brassé
  // ── Store 4 — Entretien maison ────────────────────────────────────────────
  "s4-p11": U("1556909172-54557c7e4fb7"),    // Lessive Omo
  "s4-p12": U("1583947215478-acde3adbe3f3"), // Javel
  "s4-p13": U("1558671471-3c9e687fc0af"),    // Liquide vaisselle
  "s4-p14": U("1563453392212-326f5e854473"), // Balai serpillère
  // ── Store 4 — Fruits & Légumes ───────────────────────────────────────────
  "s4-p15": U("1590080875851-b04b96b932c8"), // Niébé (haricot)
  "s4-p16": U("1518977676601-b53f82aba655"), // Pommes de terre
  // ── Store 4 — Boissons ────────────────────────────────────────────────────
  "s4-p17": U("1600271886742-f049cd451bba"), // Bouye (pain de singe)
  "s4-p18": U("1564890369478-c89ca6d9cde9"), // Thé Lipton
  "s4-p19": U("1600271886742-f049cd451bba"), // Jus de tamarin
};

/**
 * Retourne l'URL de la photo d'un produit.
 * Si pas de photo spécifique, utilise l'image par défaut de la catégorie.
 */
const FALLBACK = "/store-logo.jpeg";

export function getProductImage(productId: string, categoryName?: string): string {
  if (PRODUCT_IMAGES[productId]) return PRODUCT_IMAGES[productId];
  if (categoryName && CATEGORY_IMAGES[categoryName]) return CATEGORY_IMAGES[categoryName];
  return FALLBACK;
}

// ─── Logos et couleurs des boutiques ─────────────────────────────────────────
export const STORE_BRANDING: Record<string, {
  initials: string;
  bg: string;
  text: string;
  accent: string;
  tagline: string;
}> = {
  "store-1": {
    initials: "SB",
    bg: "from-[#1a5c38] to-[#2d7a4f]",
    text: "text-white",
    accent: "#f5a623",
    tagline: "Pont Pharmacie · Keur Massar",
  },
  "store-2": {
    initials: "SB",
    bg: "from-[#1a3c5c] to-[#2d5f7a]",
    text: "text-white",
    accent: "#38bdf8",
    tagline: "Almadies 2 · Dakar",
  },
  "store-3": {
    initials: "R",
    bg: "from-[#92400e] to-[#b45309]",
    text: "text-white",
    accent: "#fbbf24",
    tagline: "Gendarmerie · Keur Massar",
  },
  "store-4": {
    initials: "ISB",
    bg: "from-[#4c1d95] to-[#6d28d9]",
    text: "text-white",
    accent: "#a78bfa",
    tagline: "Tivaouane Peulh · Dakar",
  },
};
