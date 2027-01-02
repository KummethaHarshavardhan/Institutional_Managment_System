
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

// ALL ROUTES REQUIRE AUTHENTICATION
router.use(authMiddleware);


// CREATE FEEDBACK FORM
// Admin and Register Admin
router.post(
    "/",
    roleMiddleware("admin", "register_admin"),
    createFeedbackForm
);


// GET ALL FEEDBACK FORMS
// Admin, Register Admin and Student
router.get(
    "/",
    roleMiddleware("admin", "register_admin", "student"),
    getFeedbackForms
);


// PUBLISH FEEDBACK FORM
// Admin and Register Admin
router.patch(
    "/:id/publish",
    roleMiddleware("admin", "register_admin"),
    publishFeedbackForm
);


// SUBMIT FEEDBACK
// Student only
router.post(
    "/:id/submit",
    roleMiddleware("student"),
    submitFeedback
);


// GET FEEDBACK RESPONSES
// Admin and Register Admin
router.get(
    "/:id/responses",
    roleMiddleware("admin", "register_admin"),
    getFeedbackResponses
);


// DELETE FEEDBACK FORM
// Admin and Register Admin
router.delete(
    "/:id",
    roleMiddleware("admin", "register_admin"),
    deleteFeedbackForm
);


export default router;
