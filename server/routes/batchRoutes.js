
import express from "express";

import {
    createBatch,
    getBatches,
    getBatchById,
    updateBatch,
    deleteBatch
} from "../controllers/batchController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

// CREATE BATCH - ADMIN
router.post(
    "/",
    roleMiddleware("admin"),
    createBatch
);

// GET ALL BATCHES
router.get(
    "/",
    roleMiddleware("admin", "register_admin", "lecturer", "student"),
    getBatches
);

// GET BATCH BY ID
router.get(
    "/:id",
    roleMiddleware("admin", "register_admin", "lecturer", "student"),
    getBatchById
);

// UPDATE BATCH - ADMIN
router.put(
    "/:id",
    roleMiddleware("admin"),
    updateBatch
);

// DEACTIVATE BATCH - ADMIN
router.delete(
    "/:id",
    roleMiddleware("admin"),
    deleteBatch
);

export default router;
