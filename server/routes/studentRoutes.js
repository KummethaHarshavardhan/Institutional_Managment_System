
import express from "express";

import {
    getStudentDashboard,
    getMyProfile,
    updateMyProfile,
    getMyAttendance,
    getMyAssignments,
    getMyRecordings,
    getMyMockInterviews,
    getMyActivity
} from "../controllers/studentController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware, roleMiddleware("student"));

router.get("/dashboard", getStudentDashboard);

router.get("/profile", getMyProfile);
router.put("/profile", updateMyProfile);

router.get("/attendance", getMyAttendance);
router.get("/assignments", getMyAssignments);
router.get("/recordings", getMyRecordings);
router.get("/mock-interviews", getMyMockInterviews);
router.get("/activity", getMyActivity);

export default router;
