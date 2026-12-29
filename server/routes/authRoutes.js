
import express from "express";

import {
    login,
    googleLogin,
    changePassword,
    getMe
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/login", login);
router.post("/google", googleLogin);

// Protected routes
router.use(authMiddleware);

router.get("/me", getMe);
router.patch("/change-password", changePassword);

export default router;
