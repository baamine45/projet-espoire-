"use client";

import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

export type OrderStatusCustomerEvent = {
  orderId:     string;
  orderNumber: string;
  status:      string;
  title:       string;
  body:        string;
  changedAt:   string;
};

type Handlers = {
  onStatusUpdate: (e: OrderStatusCustomerEvent) => void;
};

export function useCustomerSocket(customerId: string | null, handlers: Handlers) {
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!customerId) return;

    const socket = io(process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000", {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_customer", customerId);
    });

    socket.on("order_status_customer", (e: OrderStatusCustomerEvent) => {
      handlersRef.current.onStatusUpdate(e);
    });

    return () => { socket.disconnect(); };
  }, [customerId]);
}
