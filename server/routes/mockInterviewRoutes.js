import express from "express";
import {
    createMockInterview,
    getMockInterviews,
    getMockInterviewById,
    updateMockInterview,
    cancelMockInterview
} from "../controllers/mockInterviewController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.post(
    "/",
    roleMiddleware("lecturer"),
    createMockInterview
);

router.get(
    "/",
    roleMiddleware("admin", "lecturer", "student"),
    getMockInterviews
);

router.get(
    "/:id",
    roleMiddleware("admin", "lecturer", "student"),
    getMockInterviewById
);

router.put(
    "/:id",
    roleMiddleware("lecturer"),
    updateMockInterview
);

router.patch(
    "/:id/cancel",
    roleMiddleware("lecturer"),
    cancelMockInterview
);

export default router;