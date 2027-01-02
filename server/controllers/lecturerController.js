
import User from "../models/User.js";
import Batch from "../models/Batch.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

import {
    asyncHandler,
    AppError,
    sendSuccess,
    validateId
} from "../utils/controllerUtils.js";


// Helper: Get lecturer's assigned batches
const getLecturerBatches = async (req) => {
    const { branchIds = [], courseIds = [] } = req.user;

    if (!branchIds.length || !courseIds.length) {
        return [];
    }

    return Batch.find({
        branch: { $in: branchIds },
        course: { $in: courseIds },
        isActive: true
    });
};


// 1. Lecturer Dashboard
export const getLecturerDashboard = asyncHandler(async (req, res) => {

    const assignedBatches = await getLecturerBatches(req);

    const batchIds = assignedBatches.map(batch => batch._id);

    const courseIds = [
        ...new Set(
            assignedBatches.map(batch => String(batch.course))
        )
    ];

    const studentIds = await Enrollment.distinct("student", {
        batch: { $in: batchIds },
        branch: { $in: req.user.branchIds },
        course: { $in: req.user.courseIds },
        status: "active"
    });

    const dashboard = {
        totalBatches: batchIds.length,
        totalCourses: courseIds.length,
        totalStudents: studentIds.length
    };

    return sendSuccess(
        res,
        "Lecturer dashboard fetched successfully",
        { dashboard }
    );
});


// 2. Get Assigned Courses
export const getAssignedCourses = asyncHandler(async (req, res) => {

    const batches = await getLecturerBatches(req);

    const batchIds = batches.map(batch => batch._id);

    const assignedBatches = await Batch.find({
        _id: { $in: batchIds }
    })
        .populate("course")
        .populate("branch")
        .sort({ createdAt: -1 });

    return sendSuccess(
        res,
        "Assigned courses fetched successfully",
        { batches: assignedBatches }
    );
});


// 3. Get Assigned Students
export const getAssignedStudents = asyncHandler(async (req, res) => {

    const assignedBatches = await getLecturerBatches(req);

    const batchIds = assignedBatches.map(batch => batch._id);

    const enrollments = await Enrollment.find({
        batch: { $in: batchIds },
        branch: { $in: req.user.branchIds },
        course: { $in: req.user.courseIds },
        status: "active"
    })
        .populate("student", "-passwordHash")
        .populate("branch")
        .populate("course")
        .populate("batch")
        .sort({ createdAt: -1 });

    // Group enrollments by student
    const studentMap = new Map();

    enrollments.forEach(enrollment => {
        if (enrollment.student) {
            const studentId = String(enrollment.student._id);

            if (!studentMap.has(studentId)) {
                studentMap.set(studentId, {
                    student: enrollment.student,
                    enrollments: []
                });
            }

            studentMap.get(studentId).enrollments.push(enrollment);
        }
    });

    const students = Array.from(studentMap.values());

    return sendSuccess(
        res,
        "Assigned students fetched successfully",
        {
            totalStudents: students.length,
            students
        }
    );
});


// 4. Get Student Details
export const getStudentDetails = asyncHandler(async (req, res) => {

    const { id } = req.params;

    if (!validateId(id)) {
        throw AppError("Invalid student ID", 400);
    }

    const assignedBatches = await getLecturerBatches(req);

    const batchIds = assignedBatches.map(batch => batch._id);

    const student = await User.findOne({
        _id: id,
        role: "student"
    }).select("-passwordHash");

    if (!student) {
        throw AppError("Student not found", 404);
    }

    const enrollments = await Enrollment.find({
        student: id,
        batch: { $in: batchIds },
        branch: { $in: req.user.branchIds },
        course: { $in: req.user.courseIds },
        status: "active"
    })
        .populate("branch")
        .populate("course")
        .populate("batch");

    if (enrollments.length === 0) {
        throw AppError(
            "You do not have access to this student's details",
            403
        );
    }

    return sendSuccess(
        res,
        "Student details fetched successfully",
        {
            student,
            enrollments
        }
    );
});
