import Course from "../models/Course.js";
import Branch from "../models/Branch.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess,
    canManageBranch
} from "../utils/controllerUtils.js";

export const createCourse = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const {
        courseName,
        courseCode,
        branch,
        description,
        duration
    } = req.body;

    if (!courseName || !courseCode || !branch) {
        throw AppError("Course name, code and branch are required");
    }

    const branchExists = await Branch.findById(branch);

    if (!branchExists) {
        throw AppError("Branch not found", 404);
    }

    const course = await Course.create({
        courseName,
        courseCode,
        branch,
        description,
        duration,
        createdBy: req.user.id
    });

    return sendSuccess(res, "Course created", { course }, 201);
});

export const getCourses = asyncHandler(async (req, res) => {

    const filter = {};

    if (req.query.branch) {
        filter.branch = req.query.branch;
    }

    if (req.user.role !== "admin") {
        filter.branch = {
            $in: req.user.branchIds
        };
    }

    const courses = await Course.find(filter)
        .populate("branch", "branchName branchCode");

    return sendSuccess(res, "Courses fetched", { courses });
});

export const getCourseById = asyncHandler(async (req, res) => {

    const course = await Course.findById(req.params.id)
        .populate("branch", "branchName");

    if (!course) {
        throw AppError("Course not found", 404);
    }

    if (!canManageBranch(req, course.branch._id)) {
        throw AppError("Access denied", 403);
    }

    return sendSuccess(res, "Course fetched", { course });
});

export const updateCourse = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const course = await Course.findByIdAndUpdate(
        req.params.id,
        {
            $set: {
                courseName: req.body.courseName,
                courseCode: req.body.courseCode,
                description: req.body.description,
                duration: req.body.duration,
                isActive: req.body.isActive
            }
        },
        { new: true, runValidators: true }
    );

    if (!course) {
        throw AppError("Course not found", 404);
    }

    return sendSuccess(res, "Course updated", { course });
});

export const deleteCourse = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const course = await Course.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true }
    );

    if (!course) {
        throw AppError("Course not found", 404);
    }

    return sendSuccess(res, "Course deactivated", { course });
});