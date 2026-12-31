
import express from "express";

import {
    addStudent,
    getStudents,
    getStudentById,
    updateStudent,
    deleteStudent,
    uploadKyc,
    verifyKyc
} from "../controllers/registerAdminController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { uploadKyc as kycUpload } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(authMiddleware, roleMiddleware("register_admin"));

router.post("/students", addStudent);
router.get("/students", getStudents);
router.get("/students/:id", getStudentById);
router.put("/students/:id", updateStudent);
router.delete("/students/:id", deleteStudent);

router.post("/students/:id/kyc", kycUpload, uploadKyc);
router.patch("/students/:id/kyc/verify", verifyKyc);

export default router;
