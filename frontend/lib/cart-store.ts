import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, CartStore } from "./types";

interface CartState {
  cart: CartStore;
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, storeId: string) => void;
  updateQuantity: (productId: string, storeId: string, quantity: number) => void;
  clearStore: (storeId: string) => void;
  clearAll: () => void;
  getTotalItems: () => number;
  getTotalAmount: () => number;
  getStoreTotal: (storeId: string) => number;
  getStoreItemCount: (storeId: string) => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: {},

      addItem: (item) =>
        set((state) => {
          const storeCart = state.cart[item.storeId];
          if (!storeCart) {
            return {
              cart: {
                ...state.cart,
                [item.storeId]: {
                  storeName: item.storeName,
                  storePhone: item.storePhone,
                  deliveryFee: 500,
                  items: [item],
                },
              },
            };
          }
          const existingIndex = storeCart.items.findIndex(
            (i) => i.productId === item.productId
          );
          if (existingIndex >= 0) {
            const updatedItems = [...storeCart.items];
            updatedItems[existingIndex] = {
              ...updatedItems[existingIndex],
              quantity: updatedItems[existingIndex].quantity + item.quantity,
            };
            return {
              cart: {
                ...state.cart,
                [item.storeId]: { ...storeCart, items: updatedItems },
              },
            };
          }
          return {
            cart: {
              ...state.cart,
              [item.storeId]: {
                ...storeCart,
                items: [...storeCart.items, item],
              },
            },
          };
        }),

      removeItem: (productId, storeId) =>
        set((state) => {
          const storeCart = state.cart[storeId];
          if (!storeCart) return state;
          const updatedItems = storeCart.items.filter(
            (i) => i.productId !== productId
          );
          if (updatedItems.length === 0) {
            const { [storeId]: _, ...rest } = state.cart;
            return { cart: rest };
          }
          return {
            cart: {
              ...state.cart,
              [storeId]: { ...storeCart, items: updatedItems },
            },
          };
        }),

      updateQuantity: (productId, storeId, quantity) =>
        set((state) => {
          const storeCart = state.cart[storeId];
          if (!storeCart) return state;
          if (quantity <= 0) {
            get().removeItem(productId, storeId);
            return state;
          }
          const updatedItems = storeCart.items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          );
          return {
            cart: {
              ...state.cart,
              [storeId]: { ...storeCart, items: updatedItems },
            },
          };
        }),

      clearStore: (storeId) =>
        set((state) => {
          const { [storeId]: _, ...rest } = state.cart;
          return { cart: rest };
        }),

      clearAll: () => set({ cart: {} }),

      getTotalItems: () => {
        const cart = get().cart;
        return Object.values(cart).reduce(
          (total, store) =>
            total + store.items.reduce((s, i) => s + i.quantity, 0),
          0
        );
      },

      getTotalAmount: () => {
        const cart = get().cart;
        return Object.values(cart).reduce((total, store) => {
          const itemsTotal = store.items.reduce(
            (s, i) => s + (i.discountPrice ?? i.price) * i.quantity,
            0
          );
          return total + itemsTotal + store.deliveryFee;
        }, 0);
      },

      getStoreTotal: (storeId) => {
        const store = get().cart[storeId];
        if (!store) return 0;
        return store.items.reduce(
          (s, i) => s + (i.discountPrice ?? i.price) * i.quantity,
          0
        );
      },

      getStoreItemCount: (storeId) => {
        const store = get().cart[storeId];
        if (!store) return 0;
        return store.items.reduce((s, i) => s + i.quantity, 0);
      },
    }),
    { name: "samba-cart" }
  )
);
