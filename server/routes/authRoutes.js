import express from "express";
import {
  registerStudent,
  registerServiceProvider,
  loginUser,
  syncOAuthUser,
  forgotPassword,
  getCurrentUser,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register/student", registerStudent);
router.post("/register/service-provider", registerServiceProvider);
router.post("/login", loginUser);
router.post("/oauth/sync", syncOAuthUser);
router.post("/forgot-password", forgotPassword);
router.get("/me", protect, getCurrentUser);

export default router;