import express from "express";

import {
    createLecturer,
    getAllLecturers,
    updateLecturer,
    deleteLecturer,

    createRegisterAdmin,
    getAllRegisterAdmins,
    updateRegisterAdmin,
    deleteRegisterAdmin,

    getAllBranches,
    createBranch,
    updateBranch,
    deleteBranch,

    assignLecturer,
    assignRegisterAdmin,
    getDashboard
} from "../controllers/adminController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware, roleMiddleware("admin"));

// Dashboard
router.get("/dashboard", getDashboard);

// Lecturer management
router.post("/lecturers", createLecturer);
router.get("/lecturers", getAllLecturers);
router.put("/lecturers/:lecturerId", updateLecturer);
router.delete("/lecturers/:lecturerId", deleteLecturer);

// Register Admin management
router.post("/register-admins", createRegisterAdmin);
router.get("/register-admins", getAllRegisterAdmins);
router.put("/register-admins/:adminId", updateRegisterAdmin);
router.delete("/register-admins/:adminId", deleteRegisterAdmin);

// Branch management
router.post("/branches", createBranch);
router.get("/branches", getAllBranches);
router.put("/branches/:branchId", updateBranch);
router.delete("/branches/:branchId", deleteBranch);

// Assignments
router.post("/assign-lecturer", assignLecturer);
router.post("/assign-register-admin", assignRegisterAdmin);

export default router;