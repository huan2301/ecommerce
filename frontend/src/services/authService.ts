import api from "@/lib/axios";

export const authService = {
  signUp: async (
    username: string,
    password: string,
    email: string,
    phone: string,
    firstName: string,
    lastName: string
  ) => {
    const res = await api.post(
      "/auth/signup",
      { username, password, email, phone, firstName, lastName },
      { withCredentials: true }
    );

    return res.data;
  },

  signIn: async (identifier: string, password: string) => {
    const res = await api.post(
      "auth/signin",
      { identifier, password },
      { withCredentials: true }
    );
    return res.data; // access token
  },

  signOut: async () => {
    return api.post("/auth/signout", { withCredentials: true });
  },

  fetchMe: async () => {
    const res = await api.get("/users/me", { withCredentials: true });
    return res.data.user;
  },

  refresh: async () => {
    const res = await api.post("/auth/refresh", { withCredentials: true });
    return res.data.accessToken;
  },

  forgotPassword: async (identifier: string) => {
    const { data } = await api.post("/auth/forgot-password", { identifier });
    return data;
  },

  verifyOtp: async (identifier: string, otp: string) => {
    const { data } = await api.post("/auth/verify-otp", { identifier, otp });
    return data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const { data } = await api.post("/auth/reset-password", { token, newPassword });
    return data;
  },

  verifyResetToken: async (token: string) => {
    const { data } = await api.get(`/auth/verify-reset-token/${token}`);
    return data;
  },
};
