
import Course from "../models/Course.js";
import Branch from "../models/Branch.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess,
    canManageBranch
} from "../utils/controllerUtils.js";

// CREATE COURSE - ADMIN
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

// GET ALL COURSES
export const getCourses = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin", "lecturer", "student"]);

    const filter = {};

    // Non-admin users can only access their assigned branches.
    if (req.user.role !== "admin") {

        const branchIds = req.user.branchIds || [];

        if (req.query.branch) {

            const allowed = branchIds.some(
                id => String(id) === String(req.query.branch)
            );

            if (!allowed) {
                throw AppError("Access denied to this branch", 403);
            }

            filter.branch = req.query.branch;

        } else {
            filter.branch = { $in: branchIds };
        }

    } else if (req.query.branch) {

        filter.branch = req.query.branch;
    }

    // Search by course name or course code.
    if (req.query.search) {

        const search = req.query.search.trim();

        filter.$or = [
            { courseName: { $regex: search, $options: "i" } },
            { courseCode: { $regex: search, $options: "i" } }
        ];
    }

    // Filter active/inactive courses.
    if (req.query.isActive !== undefined) {

        filter.isActive = req.query.isActive === "true";
    }

    const courses = await Course.find(filter)
        .populate("branch", "branchName branchCode")
        .sort({ createdAt: -1 });

    return sendSuccess(res, "Courses fetched", {
        count: courses.length,
        courses
    });
});

// GET COURSE BY ID
export const getCourseById = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin", "lecturer", "student"]);

    const course = await Course.findById(req.params.id)
        .populate("branch", "branchName branchCode");

    if (!course) {
        throw AppError("Course not found", 404);
    }

    if (!course.branch || !canManageBranch(req, course.branch._id)) {
        throw AppError("Access denied", 403);
    }

    return sendSuccess(res, "Course fetched", { course });
});

// UPDATE COURSE - ADMIN
export const updateCourse = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const course = await Course.findById(req.params.id);

    if (!course) {
        throw AppError("Course not found", 404);
    }

    const {
        courseName,
        courseCode,
        description,
        duration,
        isActive
    } = req.body;

    if (courseName !== undefined) {
        course.courseName = courseName;
    }

    if (courseCode !== undefined) {
        course.courseCode = courseCode;
    }

    if (description !== undefined) {
        course.description = description;
    }

    if (duration !== undefined) {
        course.duration = duration;
    }

    if (isActive !== undefined) {
        course.isActive = isActive;
    }

    await course.save();

    return sendSuccess(res, "Course updated", { course });
});

// DEACTIVATE COURSE - ADMIN
export const deleteCourse = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const course = await Course.findByIdAndUpdate(
        req.params.id,
        { isActive: false },
        { new: true, runValidators: true }
    );

    if (!course) {
        throw AppError("Course not found", 404);
    }

    return sendSuccess(res, "Course deactivated", { course });
});
