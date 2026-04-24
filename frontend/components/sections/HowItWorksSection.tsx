import { ShoppingCart, Package, Truck } from "lucide-react";

const steps = [
  {
    step: "1",
    icon: ShoppingCart,
    title: "Commandez",
    description:
      "Parcourez le catalogue de votre supérette préférée et ajoutez vos produits au panier",
    color: "from-[#1a5c38] to-[#2d7a4f]",
  },
  {
    step: "2",
    icon: Package,
    title: "Nous préparons",
    description:
      "Votre commande est préparée par l'équipe du magasin avec le plus grand soin",
    color: "from-[#f97316] to-[#f5a623]",
  },
  {
    step: "3",
    icon: Truck,
    title: "Nous livrons",
    description:
      "Un livreur vous apporte votre commande directement à domicile en un temps record",
    color: "from-[#1a5c38] to-[#2d7a4f]",
  },
];

export default function HowItWorksSection() {
  return (
    <section id="comment-ça-marche" className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="section-title text-2xl">COMMENT ÇA MARCHE</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10 relative">
          {/* Ligne de connexion (desktop) */}
          <div className="hidden md:block absolute top-16 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-[#1a5c38] via-[#f97316] to-[#1a5c38] opacity-20" />

          {steps.map((step, index) => (
            <div key={step.step} className="flex flex-col items-center text-center group">
              {/* Icône avec numéro */}
              <div className="relative mb-5">
                <div
                  className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all group-hover:-translate-y-1`}
                >
                  <step.icon size={40} className="text-white" />
                </div>
                <span className="absolute -top-2 -right-2 w-7 h-7 bg-white border-2 border-gray-200 rounded-full text-xs font-black text-gray-700 flex items-center justify-center shadow">
                  {step.step}
                </span>
              </div>

              <h3 className="font-bold text-xl text-gray-900 mb-2">
                {step.title}
              </h3>
              <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
