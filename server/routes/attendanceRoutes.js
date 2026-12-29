
import express from "express";

import {
    generateStudentQR,
    scanStudentQR,
    getAttendanceRecords,
    getAttendanceSummary,
    markAttendance
} from "../controllers/attendanceController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { qrLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// STUDENT QR
router.get(
    "/my-qr",
    roleMiddleware("student"),
    generateStudentQR
);

// SCAN QR
router.post(
    "/scan",
    roleMiddleware("register_admin"),
    qrLimiter,
    scanStudentQR
);

// MANUAL ATTENDANCE
router.post(
    "/manual",
    roleMiddleware("register_admin"),
    markAttendance
);

// ATTENDANCE RECORDS
router.get(
    "/records",
    roleMiddleware("admin", "register_admin", "lecturer"),
    getAttendanceRecords
);

// ATTENDANCE SUMMARY
router.get(
    "/summary",
    roleMiddleware("admin", "register_admin", "lecturer", "student"),
    getAttendanceSummary
);

export default router;
