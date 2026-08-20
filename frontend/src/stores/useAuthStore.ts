import { create } from "zustand";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import type { AuthState } from "@/types/store";
import { isAxiosError } from "axios";

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  loading: false,

  setAccessToken: (accessToken) => set({ accessToken }),

  clearState: () => set({ accessToken: null, user: null, loading: false }),

  signUp: async (username, password, email, phone, firstName, lastName) => {
    try {
      set({ loading: true });
      await authService.signUp(username, password, email, phone, firstName, lastName);
      toast.success("Đăng ký thành công! Chuyển sang trang đăng nhập.");
    } catch (error) {
      const msg = isAxiosError(error)
        ? error.response?.data?.message
        : "Đăng ký không thành công. Vui lòng thử lại!";
      toast.error(msg);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  signIn: async (identifier, password) => {
    try {
      set({ loading: true });
      const { accessToken } = await authService.signIn(identifier, password);
      set({ accessToken });

      // Lấy thông tin user sau khi đăng nhập
      const user = await authService.fetchMe();
      set({ user });

      toast.success(`Chào mừng ${user.displayName} 🎉`);
    } catch (error) {
      get().clearState();
      const msg = isAxiosError(error)
        ? error.response?.data?.message
        : "Đăng nhập không thành công!";
      toast.error(msg);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    try {
      await authService.signOut();
      get().clearState();
      toast.success("Đăng xuất thành công!");
    } catch (error) {
      console.error(error);
      get().clearState();
      toast.error("Lỗi khi đăng xuất");
    }
  },

  fetchMe: async () => {
    try {
      set({ loading: true });
      const user = await authService.fetchMe();
      set({ user });
    } catch (error) {
      // Chỉ clear token khi 401
      if (isAxiosError(error) && error.response?.status === 401) {
        get().clearState();
      } else {
        set({ user: null });
      }
      
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  refresh: async () => {
    try {
      const accessToken = await authService.refresh();
      set({ accessToken });
      // KHÔNG gọi fetchMe() 
    } catch (error) {
      get().clearState();
      // Không toast — refresh
      throw error;
    }
  },
}));