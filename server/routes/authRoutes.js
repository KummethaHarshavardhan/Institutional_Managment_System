
import express from "express";

import {
    login,
    googleLogin,
    changePassword,
    getMe,
    updateMe,
    forgotPassword,
    resetPassword
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// PUBLIC ROUTES
router.post("/login", login);
router.post("/google", googleLogin);

// FORGOT AND RESET PASSWORD
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// PROTECTED ROUTES
router.use(authMiddleware);

router.get("/me", getMe);
router.patch("/me", updateMe);
router.patch("/change-password", changePassword);

export default router;
