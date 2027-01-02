import Job from "../models/Job.js";
import Batch from "../models/Batch.js";
import Enrollment from "../models/Enrollment.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

export const createJob = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer"]);

    const {
        companyName,
        jobRole,
        description,
        requiredSkills,
        eligibility,
        salary,
        applicationLink,
        targetCourses,
        targetBatches,
        lastDate
    } = req.body;

    if (!companyName || !jobRole) {
        throw AppError("Company name and job role are required");
    }

    const batches = await Batch.find({
        _id: { $in: targetBatches || [] },
        lecturers: req.user.id
    });

    if (batches.length !== (targetBatches || []).length) {
        throw AppError("One or more batches are not assigned to you", 403);
    }

    const job = await Job.create({
        companyName,
        jobRole,
        description,
        requiredSkills,
        eligibility,
        salary,
        applicationLink,
        lecturer: req.user.id,
        targetCourses,
        targetBatches,
        lastDate,
        isPublished: false
    });

    return sendSuccess(res, "Job created", { job }, 201);
});

export const publishJob = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const job = await Job.findById(req.params.id);

    if (!job) {
        throw AppError("Job not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(job.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    job.isPublished = true;
    await job.save();

    return sendSuccess(res, "Job published", { job });
});

export const getJobs = asyncHandler(async (req, res) => {

    const filter = {};

    if (req.user.role === "student") {

        const enrollments = await Enrollment.find({
            student: req.user.id,
            status: "active"
        });

        const courseIds = enrollments.map(e => e.course);
        const batchIds = enrollments.map(e => e.batch);

        filter.isPublished = true;

        filter.$or = [
            { targetCourses: { $in: courseIds } },
            { targetBatches: { $in: batchIds } }
        ];
    }

    if (req.user.role === "lecturer") {
        filter.lecturer = req.user.id;
    }

    const jobs = await Job.find(filter)
        .populate("lecturer", "name")
        .populate("targetCourses", "courseName")
        .populate("targetBatches", "batchName");

    return sendSuccess(res, "Jobs fetched", { jobs });
});

export const updateJob = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const job = await Job.findById(req.params.id);

    if (!job) {
        throw AppError("Job not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(job.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    const fields = [
        "companyName",
        "jobRole",
        "description",
        "requiredSkills",
        "eligibility",
        "salary",
        "applicationLink",
        "lastDate"
    ];

    fields.forEach(field => {
        if (req.body[field] !== undefined) {
            job[field] = req.body[field];
        }
    });

    await job.save();

    return sendSuccess(res, "Job updated", { job });
});

export const deleteJob = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const job = await Job.findById(req.params.id);

    if (!job) {
        throw AppError("Job not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(job.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    await job.deleteOne();

    return sendSuccess(res, "Job deleted");
});
