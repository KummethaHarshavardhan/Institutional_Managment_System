import express from "express";

import {
    createAssignment,
    publishAssignment,
    getAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment,
    submitAssignment,
    evaluateSubmission,
    getSubmissions
} from "../controllers/assignmentController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { uploadAssignment } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// CREATE ASSIGNMENT
router.post(
    "/",
    roleMiddleware("lecturer"),
    uploadAssignment,
    createAssignment
);

// GET ALL ASSIGNMENTS
router.get(
    "/",
    roleMiddleware("admin", "lecturer", "register_admin", "student"),
    getAssignments
);

// PUBLISH ASSIGNMENT
router.patch(
    "/:id/publish",
    roleMiddleware("lecturer", "admin"),
    publishAssignment
);

// GET ASSIGNMENT BY ID
router.get(
    "/:id",
    roleMiddleware("admin", "lecturer", "register_admin", "student"),
    getAssignmentById
);

// UPDATE ASSIGNMENT
router.put(
    "/:id",
    roleMiddleware("lecturer"),
    updateAssignment
);

// DELETE ASSIGNMENT
router.delete(
    "/:id",
    roleMiddleware("lecturer"),
    deleteAssignment
);

// SUBMIT ASSIGNMENT
router.post(
    "/:id/submit",
    roleMiddleware("student"),
    uploadAssignment,
    submitAssignment
);

// EVALUATE SUBMISSION
router.patch(
    "/submissions/:submissionId/evaluate",
    roleMiddleware("lecturer"),
    evaluateSubmission
);

// GET SUBMISSIONS
router.get(
    "/:id/submissions",
    roleMiddleware("lecturer"),
    getSubmissions
);

export default router;