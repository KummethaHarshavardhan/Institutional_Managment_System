import express from "express";

import {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask,
    updateTaskProgress,
    getMyTasks
} from "../controllers/taskController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Student routes
router.get(
    "/my-tasks",
    roleMiddleware("student"),
    getMyTasks
);

router.patch(
    "/:taskId/progress",
    roleMiddleware("student"),
    updateTaskProgress
);

// Lecturer routes
router.post(
    "/",
    roleMiddleware("lecturer"),
    createTask
);

router.get(
    "/",
    roleMiddleware("lecturer"),
    getAllTasks
);

router.get(
    "/:id",
    roleMiddleware("lecturer"),
    getTaskById
);

router.put(
    "/:id",
    roleMiddleware("lecturer"),
    updateTask
);

router.delete(
    "/:taskId",
    roleMiddleware("lecturer"),
    deleteTask
);

export default router;