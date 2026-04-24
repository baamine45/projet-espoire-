"use client";

import { MapPin, Navigation } from "lucide-react";

export default function LocationSection() {
  const handleLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          console.log(pos.coords.latitude, pos.coords.longitude);
          // TODO: envoyer au backend et afficher les boutiques proches
        },
        (err) => console.error(err)
      );
    }
  };

  return (
    <section className="py-6 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl border-2 border-dashed border-[#1a5c38]/30 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#1a5c38]/10 rounded-xl flex items-center justify-center shrink-0">
              <MapPin size={24} className="text-[#1a5c38]" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                LOCALISATION
              </h3>
              <p className="text-gray-500 text-sm">
                Activez votre position pour trouver la boutique la plus proche
              </p>
            </div>
          </div>
          <button
            onClick={handleLocation}
            className="btn-primary shrink-0 bg-[#1a5c38] hover:bg-[#144a2d]"
            style={{ background: "#1a5c38" }}
          >
            <Navigation size={16} />
            Autoriser la localisation
          </button>
        </div>
      </div>
    </section>
  );
}
