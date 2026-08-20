import exprees from "express";
import authRoutes from "./authRoute.js";
import userRoutes from "./userRoute.js";
import productRoutes from "./productRoute.js";
import cartRoutes from "./cartRoute.js";
import orderRoutes from "./orderRoute.js";
import reviewRoutes from "./reviewRoute.js";
import adminUserRoutes from "./adminUserRoute.js";
import { protectedRoute } from "../middlewares/authMiddleware.js";
import adminRoute from "./adminRoute.js";
import categoryRoutes from "./categoryRoute.js";

const router = (app) => {
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/reviews", reviewRoutes);

  app.use(protectedRoute);
  app.use("/api/users", userRoutes);
  app.use("/api/users/admin", adminUserRoutes);

  app.use("/api/admin", protectedRoute, adminRoute);

  app.use("/api/cart", cartRoutes);
  app.use("/api/orders", orderRoutes);
};

export default router;
