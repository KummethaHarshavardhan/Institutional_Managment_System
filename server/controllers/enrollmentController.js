import Enrollment from "../models/Enrollment.js";
import User from "../models/User.js";
import Batch from "../models/Batch.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

export const createEnrollment = asyncHandler(async (req, res) => {

    requireRoles(req, ["register_admin"]);

    const { student, batch } = req.body;

    if (!student || !batch) {
        throw AppError("Student and batch are required");
    }

    const studentData = await User.findOne({
        _id: student,
        role: "student"
    });

    if (!studentData) {
        throw AppError("Student not found", 404);
    }

    const batchData = await Batch.findById(batch);

    if (!batchData) {
        throw AppError("Batch not found", 404);
    }

    const allowedBranch = req.user.branchIds.some(
        id => String(id) === String(batchData.branch)
    );

    if (!allowedBranch) {
        throw AppError("Batch belongs to another branch", 403);
    }

    const enrollment = await Enrollment.create({
        student,
        branch: batchData.branch,
        course: batchData.course,
        batch
    });

    return sendSuccess(
        res,
        "Student enrolled successfully",
        { enrollment },
        201
    );
});

export const getEnrollments = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin", "lecturer"]);

    const filter = {};

    if (req.user.role === "register_admin") {
        filter.branch = { $in: req.user.branchIds };
    }

    if (req.user.role === "lecturer") {
        const batches = await Batch.find({
            lecturers: req.user.id
        }).select("_id");

        filter.batch = { $in: batches.map(b => b._id) };
    }

    if (req.query.batch) filter.batch = req.query.batch;
    if (req.query.student) filter.student = req.query.student;

    const enrollments = await Enrollment.find(filter)
        .populate("student", "name email")
        .populate("branch", "branchName")
        .populate("course", "courseName")
        .populate("batch", "batchName");

    return sendSuccess(res, "Enrollments fetched", {
        enrollments
    });
});

export const getMyEnrollment = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const enrollments = await Enrollment.find({
        student: req.user.id,
        status: "active"
    })
        .populate("branch", "branchName")
        .populate("course", "courseName")
        .populate("batch", "batchName");

    return sendSuccess(res, "Your enrollments fetched", {
        enrollments
    });
});

export const updateEnrollment = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
        throw AppError("Enrollment not found", 404);
    }

    if (req.user.role === "register_admin") {
        const allowed = req.user.branchIds.some(
            id => String(id) === String(enrollment.branch)
        );

        if (!allowed) {
            throw AppError("Access denied", 403);
        }
    }

    if (req.body.status) {
        enrollment.status = req.body.status;
    }

    await enrollment.save();

    return sendSuccess(res, "Enrollment updated", {
        enrollment
    });
});
