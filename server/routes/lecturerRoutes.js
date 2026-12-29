import express from "express";

import {
    getLecturerDashboard,
    getAssignedCourses,
    getAssignedStudents,
    getStudentDetails
} from "../controllers/lecturerController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware, roleMiddleware("lecturer"));

router.get("/dashboard", getLecturerDashboard);
router.get("/courses", getAssignedCourses);
router.get("/students", getAssignedStudents);
router.get("/students/:id", getStudentDetails);

export default router;