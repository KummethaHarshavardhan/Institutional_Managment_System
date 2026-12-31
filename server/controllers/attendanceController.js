
import jwt from "jsonwebtoken";

import Attendance from "../models/Attendance.js";
import Enrollment from "../models/Enrollment.js";
import Batch from "../models/Batch.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// GET INDIA DATE
const getIndiaDate = () => {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata"
    }).format(new Date());
};

// GENERATE STUDENT QR TOKEN
export const generateStudentQR = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const { batchId } = req.body;

    if (!batchId) {
        throw AppError("Batch ID is required");
    }

    const enrollment = await Enrollment.findOne({
        student: req.user.id,
        batch: batchId,
        status: "active"
    });

    if (!enrollment) {
        throw AppError("You are not enrolled in this batch", 403);
    }

    const now = new Date();

    const token = jwt.sign(
        {
            studentId: req.user.id,
            batchId,
            purpose: "attendance"
        },
        process.env.QR_SECRET,
        {
            expiresIn: "30s"
        }
    );

    return sendSuccess(res, "QR generated", {
        token,
        expiresIn: 30,
        generatedAt: now
    });
});

// SCAN STUDENT QR
export const scanStudentQR = asyncHandler(async (req, res) => {

    requireRoles(req, ["register_admin"]);

    const { token } = req.body;

    if (!token) {
        throw AppError("QR token is required");
    }

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.QR_SECRET);
    } catch {
        throw AppError("QR code expired or invalid", 401);
    }

    if (decoded.purpose !== "attendance") {
        throw AppError("Invalid QR purpose", 401);
    }

    const enrollment = await Enrollment.findOne({
        student: decoded.studentId,
        batch: decoded.batchId,
        status: "active"
    });

    if (!enrollment) {
        throw AppError("Invalid student enrollment", 403);
    }

    const allowedBranches = req.user.branchIds || [];

    const branchAllowed = allowedBranches.some(
        id => String(id) === String(enrollment.branch)
    );

    if (!branchAllowed) {
        throw AppError("You cannot scan students from this branch", 403);
    }

    const now = new Date();

    const indiaTime = new Date(
        now.toLocaleString("en-US", {
            timeZone: "Asia/Kolkata"
        })
    );

    const minutes =
        indiaTime.getHours() * 60 +
        indiaTime.getMinutes();

    const opening = 10 * 60;
    const closing = 10 * 60 + 30;

    if (minutes < opening || minutes >= closing) {
        throw AppError("Attendance is closed", 403);
    }

    const attendanceDate = getIndiaDate();

    const existingAttendance = await Attendance.findOne({
        student: decoded.studentId,
        batch: decoded.batchId,
        attendanceDate
    });

    if (existingAttendance) {
        throw AppError("Attendance already marked for today", 409);
    }

    const attendance = await Attendance.create({
        student: decoded.studentId,
        branch: enrollment.branch,
        course: enrollment.course,
        batch: decoded.batchId,
        attendanceDate,
        status: "present",
        scannedBy: req.user.id,
        scannedAt: now
    });

    return sendSuccess(
        res,
        "Attendance marked successfully",
        { attendance },
        201
    );
});

// GET ATTENDANCE RECORDS

export const getAttendance = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin", "lecturer"]);

    const filter = {};

    // Register Admin: only assigned branches
    if (req.user.role === "register_admin") {
        filter.branch = {
            $in: req.user.branchIds || []
        };
    }

    // Lecturer: only assigned batches
    if (req.user.role === "lecturer") {
        const batches = await Batch.find({
            lecturers: req.user.id
        }).select("_id");

        filter.batch = {
            $in: batches.map(batch => batch._id)
        };
    }

    // Filter by student ID
    if (req.query.student) {
        filter.student = req.query.student;
    }

    // Filter by batch ID
    if (req.query.batch) {
        filter.batch = req.query.batch;
    }

    // Filter by exact date
    if (req.query.date) {
        filter.attendanceDate = req.query.date;
    }

    // Filter by date range
    if (req.query.fromDate || req.query.toDate) {
        filter.attendanceDate = {};

        if (req.query.fromDate) {
            filter.attendanceDate.$gte = req.query.fromDate;
        }

        if (req.query.toDate) {
            filter.attendanceDate.$lte = req.query.toDate;
        }
    }

    let attendance = await Attendance.find(filter)
        .populate("student", "name email")
        .populate("scannedBy", "name")
        .populate("batch", "batchName")
        .sort({ scannedAt: -1 });

    // Search by student name, email or batch name
    if (req.query.search) {
        const search = req.query.search.trim().toLowerCase();

        attendance = attendance.filter(item => {
            const studentName =
                item.student?.name?.toLowerCase() || "";

            const studentEmail =
                item.student?.email?.toLowerCase() || "";

            const batchName =
                item.batch?.batchName?.toLowerCase() || "";

            return (
                studentName.includes(search) ||
                studentEmail.includes(search) ||
                batchName.includes(search)
            );
        });
    }

    return sendSuccess(res, "Attendance fetched successfully", {
        count: attendance.length,
        attendance
    });
});

// ROUTE COMPATIBILITY: GET ATTENDANCE RECORDS
export const getAttendanceRecords = getAttendance;

// STUDENT VIEWS OWN ATTENDANCE
export const getMyAttendance = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const attendance = await Attendance.find({
        student: req.user.id
    }).sort({ attendanceDate: -1 });

    return sendSuccess(res, "Your attendance fetched", {
        attendance
    });
});

// MANUAL ATTENDANCE
export const markAttendance = asyncHandler(async (req, res) => {

    requireRoles(req, ["register_admin"]);

    const { studentId, batchId, status } = req.body;

    if (!studentId || !batchId) {
        throw AppError("Student ID and Batch ID are required");
    }

    const attendanceStatus = status || "present";

    if (!["present", "absent"].includes(attendanceStatus)) {
        throw AppError("Status must be present or absent");
    }

    const enrollment = await Enrollment.findOne({
        student: studentId,
        batch: batchId,
        status: "active"
    });

    if (!enrollment) {
        throw AppError("Active student enrollment not found", 404);
    }

    const allowedBranches = req.user.branchIds || [];

    const branchAllowed = allowedBranches.some(
        id => String(id) === String(enrollment.branch)
    );

    if (!branchAllowed) {
        throw AppError("You cannot mark attendance for this branch", 403);
    }

    const attendanceDate = req.body.attendanceDate || getIndiaDate();

    const existingAttendance = await Attendance.findOne({
        student: studentId,
        batch: batchId,
        attendanceDate
    });

    if (existingAttendance) {
        throw AppError("Attendance already exists for this student and date", 409);
    }

    const attendance = await Attendance.create({
        student: studentId,
        branch: enrollment.branch,
        course: enrollment.course,
        batch: batchId,
        attendanceDate,
        status: attendanceStatus,
        scannedBy: req.user.id,
        scannedAt: new Date()
    });

    return sendSuccess(
        res,
        "Manual attendance marked successfully",
        { attendance },
        201
    );
});

// ATTENDANCE SUMMARY
export const getAttendanceSummary = asyncHandler(async (req, res) => {

    requireRoles(req, [
        "admin",
        "register_admin",
        "lecturer",
        "student"
    ]);

    const filter = {};

    if (req.user.role === "student") {
        filter.student = req.user.id;
    }

    if (req.user.role === "register_admin") {
        filter.branch = {
            $in: req.user.branchIds || []
        };
    }

    if (req.user.role === "lecturer") {
        const batches = await Batch.find({
            lecturers: req.user.id
        }).select("_id");

        filter.batch = {
            $in: batches.map(batch => batch._id)
        };
    }

    if (req.query.student && req.user.role !== "student") {
        filter.student = req.query.student;
    }

    if (req.query.batch) {
        filter.batch = req.query.batch;
    }

    if (req.query.date) {
        filter.attendanceDate = req.query.date;
    }

    const summary = await Attendance.aggregate([
        {
            $match: filter
        },
        {
            $group: {
                _id: "$status",
                count: { $sum: 1 }
            }
        }
    ]);

    const result = {
        total: 0,
        present: 0,
        absent: 0
    };

    summary.forEach(item => {
        result.total += item.count;

        if (item._id === "present") {
            result.present = item.count;
        }

        if (item._id === "absent") {
            result.absent = item.count;
        }
    });

    return sendSuccess(res, "Attendance summary fetched", {
        summary: result
    });
});