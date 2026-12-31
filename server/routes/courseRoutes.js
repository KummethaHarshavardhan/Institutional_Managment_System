
import express from "express";

import {
    createCourse,
    getCourses,
    getCourseById,
    updateCourse,
    deleteCourse
} from "../controllers/courseController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// ALL ROUTES REQUIRE AUTHENTICATION
router.use(authMiddleware);

// CREATE COURSE - ADMIN
router.post(
    "/",
    roleMiddleware("admin"),
    createCourse
);

// GET ALL COURSES
router.get(
    "/",
    roleMiddleware("admin", "register_admin", "lecturer", "student"),
    getCourses
);

// GET COURSE BY ID
router.get(
    "/:id",
    roleMiddleware("admin", "register_admin", "lecturer", "student"),
    getCourseById
);

// UPDATE COURSE - ADMIN
router.put(
    "/:id",
    roleMiddleware("admin"),
    updateCourse
);

// DEACTIVATE COURSE - ADMIN
router.delete(
    "/:id",
    roleMiddleware("admin"),
    deleteCourse
);

export default router;
