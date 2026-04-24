"use client";

import { useState, useCallback, useEffect } from "react";
import { X, Package } from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { useCustomerSocket, type OrderStatusCustomerEvent } from "@/lib/useCustomerSocket";

type Toast = OrderStatusCustomerEvent & { id: number };

const STATUS_COLORS: Record<string, string> = {
  confirmed:        "border-l-blue-500   bg-blue-50",
  preparing:        "border-l-orange-500 bg-orange-50",
  out_for_delivery: "border-l-purple-500 bg-purple-50",
  delivered:        "border-l-green-500  bg-green-50",
  cancelled:        "border-l-red-500    bg-red-50",
};

export default function OrderNotification() {
  const { user, isAuthenticated } = useAuthStore();
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const customerId = mounted && isAuthenticated && user
    ? user.id ?? null
    : null;

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useCustomerSocket(customerId, {
    onStatusUpdate: (e) => {
      const toast: Toast = { ...e, id: Date.now() };
      setToasts((prev) => [toast, ...prev].slice(0, 5));
      setTimeout(() => remove(toast.id), 6000);
    },
  });

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-20 right-4 z-[100] flex flex-col gap-2 w-80">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`border-l-4 rounded-xl shadow-lg p-4 flex items-start gap-3 animate-slide-in ${STATUS_COLORS[toast.status] ?? "border-l-gray-400 bg-gray-50"}`}
        >
          <Package size={18} className="text-gray-600 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 text-sm">{toast.title}</p>
            <p className="text-xs text-gray-600 mt-0.5">{toast.body}</p>
            <p className="text-xs text-gray-400 mt-1">Commande #{toast.orderNumber}</p>
          </div>
          <button onClick={() => remove(toast.id)} className="shrink-0 text-gray-400 hover:text-gray-600">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
