import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

import adminRoutes from "./routes/adminRoutes.js";
import lecturerRoutes from "./routes/lecturerRoutes.js";

import assignmentRoutes from "./routes/assignmentRoutes.js";
import recordingRoutes from "./routes/recordingRoutes.js";
import mockInterviewRoutes from "./routes/mockInterviewRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import seedAdmin from "./utils/seedAdmin.js";
dotenv.config();

const app=express();



const PORT=process.env.PORT || 5000;

app.use(express.json({ limit :"10mb"}));
app.use(express.urlencoded({ extended : true}));

app.use("/api",apiLimiter);



app.get("/", (req,res)=>{
    res.status(200).json({
        success:true,
        message: "Institute Management System API is running"
    });
});

app.use("/api/admin", adminRoutes);
app.use("/api/lecturer", lecturerRoutes);

app.use("/api/assignments", assignmentRoutes);

app.use("/api/recordings", recordingRoutes);

app.use("/api/mock-interviews", mockInterviewRoutes);

app.use("/api/tasks", taskRoutes);

const startServer = async () => {
    try {
        await connectDb();

        // Create initial admin from .env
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

