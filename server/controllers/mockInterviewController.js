import MockInterview from "../models/MockInterview.js";
import Batch from "../models/Batch.js";
import Enrollment from "../models/Enrollment.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// CREATE MOCK INTERVIEW
export const createMockInterview = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer"]);

    const {
        title,
        topic,
        course,
        batch,
        selectedStudents,
        scheduledAt,
        duration,
        meetLink
    } = req.body;

    if (!title || !scheduledAt || !selectedStudents?.length) {
        throw AppError("Required interview details are missing");
    }

    const interviewDate = new Date(scheduledAt);

    if (Number.isNaN(interviewDate.getTime()) || interviewDate <= new Date()) {
        throw AppError("Interview date must be in the future");
    }

    const batchData = await Batch.findOne({
        _id: batch,
        lecturers: req.user.id
    });

    if (!batchData) {
        throw AppError("You are not assigned to this batch", 403);
    }

    const enrollments = await Enrollment.find({
        batch,
        student: { $in: selectedStudents },
        status: "active"
    });

    const enrolledIds = new Set(
        enrollments.map(e => String(e.student))
    );

    if (
        selectedStudents.some(id => !enrolledIds.has(String(id))) ||
        enrolledIds.size !== new Set(selectedStudents.map(String)).size
    ) {
        throw AppError("Selected students must belong to your batch");
    }

    const interview = await MockInterview.create({
        title,
        topic,
        lecturer: req.user.id,
        course: batchData.course,
        batch,
        selectedStudents: selectedStudents.map(student => ({
            student,
            status: "scheduled"
        })),
        scheduledAt: interviewDate,
        duration: duration || 30,
        meetLink
    });

    return sendSuccess(
        res,
        "Mock interview scheduled",
        { interview },
        201
    );
});

// GET MOCK INTERVIEWS
export const getMockInterviews = asyncHandler(async (req, res) => {

    const filter = {};

    if (req.user.role === "student") {
        filter["selectedStudents.student"] = req.user.id;
    }

    if (req.user.role === "lecturer") {
        filter.lecturer = req.user.id;
    }

    const interviews = await MockInterview.find(filter)
        .populate("lecturer", "name email")
        .populate("course", "courseName")
        .populate("batch", "batchName")
        .populate("selectedStudents.student", "name email")
        .sort({ scheduledAt: 1 });

    return sendSuccess(res, "Mock interviews fetched", {
        interviews
    });
});

// UPDATE INTERVIEW
export const updateMockInterview = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const interview = await MockInterview.findById(req.params.id);

    if (!interview) {
        throw AppError("Interview not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(interview.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    const fields = [
        "title",
        "topic",
        "scheduledAt",
        "duration",
        "meetLink",
        "status"
    ];

    fields.forEach(field => {
        if (req.body[field] !== undefined) {
            interview[field] = req.body[field];
        }
    });

    await interview.save();

    return sendSuccess(res, "Interview updated", {
        interview
    });
});

// SUBMIT STUDENT INTERVIEW RESULT
export const updateInterviewResult = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer"]);

    const { studentId, status, marks, feedback } = req.body;

    const interview = await MockInterview.findById(req.params.id);

    if (!interview) {
        throw AppError("Interview not found", 404);
    }

    if (String(interview.lecturer) !== String(req.user.id)) {
        throw AppError("Access denied", 403);
    }

    const studentResult = interview.selectedStudents.find(
        item => String(item.student) === String(studentId)
    );

    if (!studentResult) {
        throw AppError("Student not selected for this interview", 404);
    }

    if (status && !["scheduled", "completed", "absent", "rescheduled"].includes(status)) {
        throw AppError("Invalid interview status");
    }

    studentResult.status = status || studentResult.status;

    if (marks !== undefined) {
        if (typeof marks !== "number" || marks < 0) {
            throw AppError("Invalid interview marks");
        }

        studentResult.marks = marks;
    }

    if (feedback !== undefined) {
        studentResult.feedback = feedback;
    }

    await interview.save();

    return sendSuccess(res, "Interview result updated", {
        interview
    });
});

// DELETE INTERVIEW
export const deleteMockInterview = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const interview = await MockInterview.findById(req.params.id);

    if (!interview) {
        throw AppError("Interview not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(interview.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    await interview.deleteOne();

    return sendSuccess(res, "Interview deleted");
});


// CANCEL MOCK INTERVIEW
export const cancelMockInterview = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const interview = await MockInterview.findById(req.params.id);

    if (!interview) {
        throw AppError("Interview not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(interview.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    if (interview.status === "cancelled") {
        throw AppError("Interview is already cancelled");
    }

    interview.status = "cancelled";

    await interview.save();

    return sendSuccess(res, "Interview cancelled successfully", {
        interview
    });
});

// GET SINGLE MOCK INTERVIEW
export const getMockInterviewById = asyncHandler(async (req, res) => {

    const interview = await MockInterview.findById(req.params.id)
        .populate("lecturer", "name email")
        .populate("course", "courseName")
        .populate("batch", "batchName")
        .populate("selectedStudents.student", "name email");

    if (!interview) {
        throw AppError("Interview not found", 404);
    }

    // Admin can view all interviews
    if (req.user.role === "admin") {
        return sendSuccess(res, "Interview fetched successfully", {
            interview
        });
    }

    // Lecturer can view only their own interviews
    if (
        req.user.role === "lecturer" &&
        String(interview.lecturer._id) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    // Student can view only interviews assigned to them
    if (
        req.user.role === "student" &&
        !interview.selectedStudents.some(
            item => String(item.student?._id) === String(req.user.id)
        )
    ) {
        throw AppError("Access denied", 403);
    }

    if (!["lecturer", "student"].includes(req.user.role)) {
        throw AppError("Access denied", 403);
    }

    return sendSuccess(res, "Interview fetched successfully", {
        interview
    });
});