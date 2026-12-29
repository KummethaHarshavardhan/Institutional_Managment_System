
import express from "express";

import {
    createFeedbackForm,
    publishFeedbackForm,
    getFeedbackForms,
    submitFeedback,
    getFeedbackResponses,
    deleteFeedbackForm
} from "../controllers/feedbackController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Create feedback form
router.post(
    "/",
    roleMiddleware("register_admin", "admin"),
    createFeedbackForm
);

// Get feedback forms
router.get(
    "/",
    roleMiddleware("admin", "register_admin", "student"),
    getFeedbackForms
);

// Publish feedback form
router.patch(
    "/:id/publish",
    roleMiddleware("register_admin", "admin"),
    publishFeedbackForm
);

// Submit feedback
router.post(
    "/:id/submit",
    roleMiddleware("student"),
    submitFeedback
);

// Get feedback responses
router.get(
    "/:id/responses",
    roleMiddleware("admin", "register_admin"),
    getFeedbackResponses
);

// Delete feedback form
router.delete(
    "/:id",
    roleMiddleware("register_admin", "admin"),
    deleteFeedbackForm
);

export default router;
