import api from "@/lib/axios";
import type { ProductFilters, ProductListResponse, Product } from "@/types/product";

export const productService = {
  getProducts: async (filters: ProductFilters = {}): Promise<ProductListResponse> => {
    const { data } = await api.get("/products", { params: filters });
    return data;
  },

  getProductBySlug: async (slug: string): Promise<Product> => {
    const { data } = await api.get(`/products/${slug}`);
    return data;
  },

  getCategories: async () => {
    const { data } = await api.get("/categories");
    return data;
  },

  // Admin
  createProduct: async (formData: FormData): Promise<Product> => {
    const { data } = await api.post("/products", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  updateProduct: async (id: string, payload: Partial<Product>): Promise<Product> => {
    const { data } = await api.put(`/products/${id}`, payload);
    return data;
  },

  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
  },
};