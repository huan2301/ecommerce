import api from "@/lib/axios";
import type { Order, CreateOrderPayload } from "@/types/order";

export const orderService = {
  createOrder: async (payload: CreateOrderPayload): Promise<{ orderId: string; message: string }> => {
    const { data } = await api.post("/orders", payload);
    return data;
  },

  getMyOrders: async (params?: { page?: number; status?: string }): Promise<{
    orders: Order[]; total: number;
  }> => {
    const { data } = await api.get("/orders", { params });
    return data;
  },

  getOrderById: async (id: string): Promise<Order> => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  },

  cancelOrder: async (id: string): Promise<void> => {
    await api.patch(`/orders/${id}/cancel`);
  },

  // Admin
  getAllOrders: async (params?: { page?: number; status?: string }) => {
    const { data } = await api.get("/admin/orders", { params });
    return data;
  },

  updateOrderStatus: async (id: string, status: string) => {
    const { data } = await api.patch(`/admin/orders/${id}/status`, { status });
    return data;
  },
};