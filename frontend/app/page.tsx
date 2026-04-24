import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/sections/HeroSection";
import HowItWorksSection from "@/components/sections/HowItWorksSection";
import StoresSection from "@/components/sections/StoresSection";
import CategoriesSection from "@/components/sections/CategoriesSection";
import OffersSection from "@/components/sections/OffersSection";
import LocationSection from "@/components/sections/LocationSection";
import PaymentSection from "@/components/sections/PaymentSection";
import TestimonialsSection from "@/components/sections/TestimonialsSection";
import AdminHomeSection from "@/components/sections/AdminHomeSection";
import SupportSection from "@/components/sections/SupportSection";
import CTAFinalSection from "@/components/sections/CTAFinalSection";

/**
 * Ordre des sections (flux marketing optimal) :
 * 1. Hero          — première impression + CTA principal
 * 2. HowItWorks    — expliquer le concept en 3 étapes (confiance)
 * 3. Stores        — découvrir les 4 boutiques
 * 4. Categories    — parcourir les produits par rayon
 * 5. Offers        — promotions du moment (incitation)
 * 6. Location      — zones de livraison (rassurer)
 * 7. Payment       — modes de paiement (rassurer)
 * 8. Testimonials  — avis clients (preuve sociale)
 * 9. Admin         — widget visible uniquement pour les admins connectés
 * 10. Support      — recommandations / contact
 * 11. CTA Final    — dernier appel à l'action
 */
export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <HeroSection />
        <HowItWorksSection />
        <StoresSection />
        <CategoriesSection />
        <OffersSection />
        <LocationSection />
        <PaymentSection />
        <TestimonialsSection />
        <AdminHomeSection />
        <SupportSection />
        <CTAFinalSection />
      </main>
      <Footer />
    </>
  );
}
