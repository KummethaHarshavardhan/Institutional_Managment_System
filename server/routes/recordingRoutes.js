import express from "express";

import {
    createRecording,
    publishRecording,
    getRecordings,
    getRecordingById,
    updateRecording,
    deleteRecording
} from "../controllers/recordingController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

import {
    uploadRecording as recordingUpload
} from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// CREATE RECORDING
router.post(
    "/",
    roleMiddleware("lecturer"),
    recordingUpload,
    createRecording
);

// GET ALL RECORDINGS
router.get(
    "/",
    roleMiddleware("admin", "lecturer", "student"),
    getRecordings
);

// PUBLISH RECORDING
router.patch(
    "/:id/publish",
    roleMiddleware("lecturer", "admin"),
    publishRecording
);

// GET RECORDING BY ID
router.get(
    "/:id",
    roleMiddleware("admin", "lecturer", "student"),
    getRecordingById
);

// UPDATE RECORDING
router.put(
    "/:id",
    roleMiddleware("lecturer", "admin"),
    updateRecording
);

// DELETE RECORDING
router.delete(
    "/:id",
    roleMiddleware("lecturer", "admin"),
    deleteRecording
);

export default router;