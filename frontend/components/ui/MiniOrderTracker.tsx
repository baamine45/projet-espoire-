"use client";

import { Package, Clock, CheckCircle, XCircle, Truck } from "lucide-react";

const STEPS: { key: string; label: string; icon: typeof Package }[] = [
  { key: "pending",          label: "Reçue",       icon: Clock        },
  { key: "confirmed",        label: "Confirmée",   icon: CheckCircle  },
  { key: "preparing",        label: "Préparation", icon: Package      },
  { key: "out_for_delivery", label: "Livraison",   icon: Truck        },
  { key: "delivered",        label: "Livrée",      icon: CheckCircle  },
];

const STEP_ORDER = STEPS.map((s) => s.key);

export default function MiniOrderTracker({ status }: { status: string }) {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-1.5 text-xs text-red-500 font-semibold">
        <XCircle size={13} /> Commande annulée
      </div>
    );
  }

  const currentIdx = STEP_ORDER.indexOf(status);

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const done   = i <= currentIdx;
        const active = step.key === status;
        const Icon   = step.icon;
        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center gap-0.5">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                active ? "bg-[#f97316] ring-2 ring-orange-200" :
                done   ? "bg-[#1a5c38]" : "bg-gray-100"
              }`}>
                <Icon size={11} className={done || active ? "text-white" : "text-gray-300"} />
              </div>
              <span className={`text-[9px] font-medium leading-none ${
                active ? "text-[#f97316]" : done ? "text-[#1a5c38]" : "text-gray-300"
              }`}>{step.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 w-5 sm:w-7 mb-3 mx-0.5 ${i < currentIdx ? "bg-[#1a5c38]/40" : "bg-gray-100"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
