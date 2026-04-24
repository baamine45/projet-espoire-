"use client";

import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

export type NewOrderEvent = {
  orderId:       string;
  orderNumber:   string;
  customer:      string;
  total:         number;
  itemsCount:    number;
  paymentMethod: string;
  createdAt:     string;
};

export type OrderStatusEvent = {
  orderId: string;
  status:  string;
};

type Handlers = {
  onNewOrder?:     (e: NewOrderEvent)     => void;
  onStatusUpdate?: (e: OrderStatusEvent)  => void;
};

export function useOrderSocket(storeId: string | null, handlers: Handlers) {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (!storeId) return;

    const socket = io(process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000", {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_store", storeId);
    });

    if (handlers.onNewOrder) {
      socket.on("new_order", handlers.onNewOrder);
    }
    if (handlers.onStatusUpdate) {
      socket.on("order_status_updated", handlers.onStatusUpdate);
    }

    return () => {
      socket.disconnect();
    };
  }, [storeId]);
}
