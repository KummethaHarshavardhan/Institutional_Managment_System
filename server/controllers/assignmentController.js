import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Batch from "../models/Batch.js";
import Enrollment from "../models/Enrollment.js";

import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// SAVE UPLOADED FILES LOCALLY
const saveUploadedFiles = async (files, folder) => {

    if (!files || files.length === 0) {
        return [];
    }

    const uploadDirectory = path.join(
        process.cwd(),
        "uploads",
        folder
    );

    await fs.mkdir(uploadDirectory, { recursive: true });

    const savedFiles = [];

    for (const file of files) {

        const extension = path.extname(file.originalname);
        const fileName = `${randomUUID()}${extension}`;

        const filePath = path.join(uploadDirectory, fileName);

        await fs.writeFile(filePath, file.buffer);

        savedFiles.push({
            fileName: file.originalname,
            fileUrl: `/uploads/${folder}/${fileName}`
        });
    }

    return savedFiles;
};


// CREATE ASSIGNMENT
export const createAssignment = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer"]);

    const {
        title,
        description,
        course,
        batch,
        weekNumber,
        questions,
        totalMarks,
        dueDate
    } = req.body;

    if (!title || !course || !batch || !dueDate) {
        throw AppError("Required assignment details are missing");
    }

    const batchData = await Batch.findOne({
        _id: batch,
        course,
        lecturers: req.user.id
    });

    if (!batchData) {
        throw AppError("You are not assigned to this batch", 403);
    }

    if (new Date(dueDate) <= new Date()) {
        throw AppError("Due date must be in the future");
    }

    const attachments = await saveUploadedFiles(
        req.files,
        "assignments"
    );

    const assignment = await Assignment.create({
        title,
        description,
        course,
        batch,
        lecturer: req.user.id,
        weekNumber,
        questions,
        attachments,
        totalMarks,
        dueDate,
        isPublished: false
    });

    return sendSuccess(
        res,
        "Assignment created",
        { assignment },
        201
    );
});


// PUBLISH ASSIGNMENT
export const publishAssignment = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
        throw AppError("Assignment not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(assignment.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    assignment.isPublished = true;
    await assignment.save();

    return sendSuccess(res, "Assignment published", {
        assignment
    });
});


// GET ALL ASSIGNMENTS
export const getAssignments = asyncHandler(async (req, res) => {

    const filter = {};

    if (req.user.role === "student") {

        const enrollments = await Enrollment.find({
            student: req.user.id,
            status: "active"
        }).select("batch");

        filter.batch = {
            $in: enrollments.map(e => e.batch)
        };

        filter.isPublished = true;
    }

    if (req.user.role === "lecturer") {
        filter.lecturer = req.user.id;
    }

    if (req.query.batch) {
        filter.batch = req.query.batch;
    }

    const assignments = await Assignment.find(filter)
        .populate("course", "courseName")
        .populate("batch", "batchName")
        .populate("lecturer", "name");

    return sendSuccess(res, "Assignments fetched", {
        assignments
    });
});


// GET ASSIGNMENT BY ID
export const getAssignmentById = asyncHandler(async (req, res) => {

    const assignment = await Assignment.findById(req.params.id)
        .populate("course", "courseName")
        .populate("batch", "batchName")
        .populate("lecturer", "name email");

    if (!assignment) {
        throw AppError("Assignment not found", 404);
    }

    if (req.user.role === "student") {

        if (!assignment.isPublished) {
            throw AppError("Assignment is not published", 403);
        }

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            batch: assignment.batch._id,
            status: "active"
        });

        if (!enrollment) {
            throw AppError("You are not enrolled in this batch", 403);
        }
    }

    if (
        req.user.role === "lecturer" &&
        String(assignment.lecturer._id) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    return sendSuccess(res, "Assignment fetched", {
        assignment
    });
});


// UPDATE ASSIGNMENT
export const updateAssignment = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
        throw AppError("Assignment not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(assignment.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    const fields = [
        "title",
        "description",
        "weekNumber",
        "questions",
        "totalMarks",
        "dueDate"
    ];

    fields.forEach(field => {
        if (req.body[field] !== undefined) {
            assignment[field] = req.body[field];
        }
    });

    await assignment.save();

    return sendSuccess(res, "Assignment updated", {
        assignment
    });
});


// DELETE ASSIGNMENT
export const deleteAssignment = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
        throw AppError("Assignment not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(assignment.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    await assignment.deleteOne();

    return sendSuccess(res, "Assignment deleted");
});


// SUBMIT ASSIGNMENT
export const submitAssignment = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
        throw AppError("Assignment not found", 404);
    }

    if (!assignment.isPublished) {
        throw AppError("Assignment is not published", 403);
    }

    const enrollment = await Enrollment.findOne({
        student: req.user.id,
        batch: assignment.batch,
        status: "active"
    });

    if (!enrollment) {
        throw AppError("You are not enrolled in this batch", 403);
    }

    const existingSubmission = await Submission.findOne({
        assignment: assignment._id,
        student: req.user.id
    });

    if (
        existingSubmission &&
        existingSubmission.status !== "pending"
    ) {
        throw AppError("Assignment has already been submitted", 409);
    }

    if (
        !req.body.answerText &&
        (!req.files || req.files.length === 0)
    ) {
        throw AppError("Provide answer text or upload a file");
    }

    const files = await saveUploadedFiles(
        req.files,
        "submissions"
    );

    const submittedAt = new Date();

    const status =
        submittedAt > new Date(assignment.dueDate)
            ? "late"
            : "submitted";

    let submission;

    if (existingSubmission) {

        existingSubmission.answerText = req.body.answerText || "";
        existingSubmission.files = files;
        existingSubmission.submittedAt = submittedAt;
        existingSubmission.status = status;

        submission = await existingSubmission.save();

    } else {

        submission = await Submission.create({
            assignment: assignment._id,
            student: req.user.id,
            answerText: req.body.answerText || "",
            files,
            submittedAt,
            status
        });
    }

    return sendSuccess(
        res,
        "Assignment submitted successfully",
        { submission },
        201
    );
});


// EVALUATE SUBMISSION
export const evaluateSubmission = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer"]);

    const { marks, feedback } = req.body;

    if (marks === undefined || marks === null || marks === "") {
        throw AppError("Marks are required");
    }

    const submission = await Submission.findById(
        req.params.submissionId
    ).populate("assignment");

    if (!submission) {
        throw AppError("Submission not found", 404);
    }

    if (
        String(submission.assignment.lecturer) !==
        String(req.user.id)
    ) {
        throw AppError("You cannot evaluate this submission", 403);
    }

    const obtainedMarks = Number(marks);

    if (
        !Number.isFinite(obtainedMarks) ||
        obtainedMarks < 0 ||
        obtainedMarks > submission.assignment.totalMarks
    ) {
        throw AppError("Invalid marks");
    }

    submission.marks = obtainedMarks;
    submission.feedback = feedback || "";
    submission.status = "evaluated";
    submission.evaluatedBy = req.user.id;
    submission.evaluatedAt = new Date();

    await submission.save();

    return sendSuccess(res, "Submission evaluated successfully", {
        submission
    });
});


// GET SUBMISSIONS FOR AN ASSIGNMENT
export const getSubmissions = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer"]);

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
        throw AppError("Assignment not found", 404);
    }

    if (String(assignment.lecturer) !== String(req.user.id)) {
        throw AppError("You cannot view these submissions", 403);
    }

    const submissions = await Submission.find({
        assignment: assignment._id
    })
        .populate("student", "name email")
        .populate("evaluatedBy", "name")
        .sort({ submittedAt: -1 });

    return sendSuccess(res, "Submissions fetched", {
        submissions
    });
});