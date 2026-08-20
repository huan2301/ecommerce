import express from "express";
import {
  adminListUsers,
  adminUpdateUser,
  adminDeleteUser,
  adminSetAdminRole,
} from "../controllers/adminUserControllers.js";

const router = express.Router();

// Admin APIs
router.get("/", adminListUsers); // GET /api/users/admin
router.put("/:id", adminUpdateUser); // PUT /api/users/admin/:id
router.delete("/:id", adminDeleteUser); // DELETE /api/users/admin/:id
router.put("/:id/role", adminSetAdminRole); // PUT /api/users/admin/:id/role

export default router;
