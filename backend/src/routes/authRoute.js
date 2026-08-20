import express from 'express';
import { signIn, signUp, signOut, refreshToken } from '../controllers/authControllers.js';
import {
  forgotPassword,
  verifyOtp,
  resetPassword,
  verifyResetToken,
} from "../controllers/passwordResetController.js";

const router = express.Router();

router.post('/signup', signUp);

router.post('/signin', signIn);

router.post('/signout', signOut);

router.post("/refresh", refreshToken);

router.post("/forgot-password",       forgotPassword);
router.post("/verify-otp",            verifyOtp);
router.post("/reset-password",        resetPassword);
router.get("/verify-reset-token/:token", verifyResetToken);

export default router;