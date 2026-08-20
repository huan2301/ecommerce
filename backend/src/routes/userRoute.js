import express from "express";
import { authMe, updateMe, changePassword, updateAvatar } from "../controllers/userControllers.js";
import { upload } from "../middlewares/upload.js";

const router = express.Router();

router.get("/me",           authMe);
router.put("/me",           updateMe);
router.put("/me/password",  changePassword);
router.put("/me/avatar",    upload.single("avatar"), updateAvatar);

export default router;