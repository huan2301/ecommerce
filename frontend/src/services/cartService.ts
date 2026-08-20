import api from "@/lib/axios";
import type { Cart } from "@/types/cart";

export const cartService = {
  getCart: async (): Promise<Cart> => {
    const { data } = await api.get("/cart");
    return data;
  },

  addItem: async (productId: string, size: string, color: string, quantity = 1) => {
    const { data } = await api.post("/cart", { productId, size, color, quantity });
    return data;
  },

  updateItem: async (productId: string, size: string, color: string, quantity: number) => {
    const { data } = await api.put("/cart", { productId, size, color, quantity });
    return data;
  },

  clearCart: async () => {
    const { data } = await api.delete("/cart");
    return data;
  },
};