
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

// Database
import connectDb from "./config/db.js";

// Seed Admin
import seedAdmin from "./utils/seedAdmin.js";

// Middlewares
import { apiLimiter } from "./middleware/rateLimitMiddleware.js";
import notFoundMiddleware from "./middleware/notFoundMiddleware.js";
import errorMiddleware from "./middleware/errorMiddleware.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import registerAdminRoutes from "./routes/registerAdminRoutes.js";
import lecturerRoutes from "./routes/lecturerRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import recordingRoutes from "./routes/recordingRoutes.js";
import mockInterviewRoutes from "./routes/mockInterviewRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import batchRoutes from "./routes/batchRoutes.js";


// Environment
const app = express();
const PORT = process.env.PORT || 5000;

// SECURITY
app.use(helmet());

// CORS
app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        credentials: true
    })
);

// BODY PARSER
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// RATE LIMITER
app.use("/api", apiLimiter);

// HEALTH CHECK
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Institution Management System API is running"
    });
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/register-admin", registerAdminRoutes);
app.use("/api/lecturer", lecturerRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/recordings", recordingRoutes);
app.use("/api/mock-interviews", mockInterviewRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/admin/courses", courseRoutes);
app.use("/api/admin/batches", batchRoutes);

// STATIC UPLOADS
app.use("/uploads", express.static("uploads"));

// 404 HANDLER
app.use(notFoundMiddleware);

// GLOBAL ERROR HANDLER
app.use(errorMiddleware);

// START SERVER
const startServer = async () => {
    try {
        await connectDb();

        await seedAdmin();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`API URL: http://localhost:${PORT}/api`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
