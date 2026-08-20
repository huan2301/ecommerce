import { create } from "zustand";
import { toast } from "sonner";
import { cartService } from "@/services/cartService";
import type { CartState } from "@/types/cart";

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  total: 0,
  loading: false,

  fetchCart: async () => {
    try {
      set({ loading: true });
      const cart = await cartService.getCart();
      set({ items: cart.items, total: cart.total });
    } catch {
      // user chưa login thì cart trống — không toast lỗi
      set({ items: [], total: 0 });
    } finally {
      set({ loading: false });
    }
  },

  addItem: async (productId, size, color, quantity = 1) => {
    try {
      set({ loading: true });
      await cartService.addItem(productId, size, color, quantity);
      await get().fetchCart();
      toast.success("Đã thêm vào giỏ hàng 🛍️");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Không thể thêm vào giỏ hàng");
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  updateItem: async (productId, size, color, quantity) => {
    try {
      await cartService.updateItem(productId, size, color, quantity);
      await get().fetchCart();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Không thể cập nhật giỏ hàng");
    }
  },

  clearCartLocal: () => set({ items: [], total: 0 }),
}));