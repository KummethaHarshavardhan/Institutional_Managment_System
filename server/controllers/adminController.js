import User from "../models/User.js";
import Branch from "../models/Branch.js";
import Course from "../models/Course.js";
import Assignment from "../models/Assignment.js";
import Recording from "../models/Recording.js";
import MockInterview from "../models/MockInterview.js";
import Attendance from "../models/Attendance.js";
import Notification from "../models/Notification.js";
import bcrypt from "bcryptjs";

import {
    asyncHandler,
    AppError,
    sendSuccess,
    validateId
} from "../utils/controllerUtils.js";

// ==========================================
// 1. ADMIN DASHBOARD
// ==========================================

export const getAdminDashboard = asyncHandler(async (req, res) => {
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata"
    }).format(new Date());

    const [
        totalStudents,
        totalLecturers,
        totalRegisterAdmins,
        totalBranches,
        activeStudents,
        activeLecturers,
        totalAssignments,
        totalRecordings,
        totalMockInterviews,
        todayAttendance,
        unreadNotifications
    ] = await Promise.all([
        User.countDocuments({ role: "student" }),
        User.countDocuments({ role: "lecturer" }),
        User.countDocuments({ role: "register_admin" }),
        Branch.countDocuments(),
        User.countDocuments({ role: "student", status: "active" }),
        User.countDocuments({ role: "lecturer", status: "active" }),
        Assignment.countDocuments(),
        Recording.countDocuments(),
        MockInterview.countDocuments(),
        Attendance.countDocuments({ attendanceDate: today }),
        Notification.countDocuments({
            recipient: req.user.id,
            isRead: false
        })
    ]);

    return sendSuccess(res, "Admin dashboard fetched successfully", {
        totalStudents,
        totalLecturers,
        totalRegisterAdmins,
        totalBranches,
        activeStudents,
        activeLecturers,
        totalAssignments,
        totalRecordings,
        totalMockInterviews,
        todayAttendance,
        unreadNotifications
    });
});

// ==========================================
// 2. GET ALL BRANCHES
// ==========================================

export const getAllBranches = asyncHandler(async (req, res) => {
    const filter = {};

    if (req.query.search) {
        const term = String(req.query.search).trim();

        filter.$or = [
            { branchName: { $regex: term, $options: "i" } },
            { branchCode: { $regex: term, $options: "i" } },
            { city: { $regex: term, $options: "i" } }
        ];
    }

    if (req.query.isActive !== undefined) {
        filter.isActive = req.query.isActive === "true";
    }

    const branches = await Branch.find(filter)
        .sort({ createdAt: -1 });

    return sendSuccess(res, "Branches fetched successfully", {
        count: branches.length,
        branches
    });
});

// ==========================================
// 3. CREATE BRANCH
// ==========================================

export const createBranch = asyncHandler(async (req, res) => {
    const {
        branchName,
        branchCode,
        address,
        city,
        state
    } = req.body;

    if (!branchName || !branchCode) {
        throw AppError("Branch name and code are required", 400);
    }

    const existingBranch = await Branch.findOne({
        $or: [
            { branchName: branchName.trim() },
            { branchCode: branchCode.trim().toUpperCase() }
        ]
    });

    if (existingBranch) {
        throw AppError("Branch name or code already exists", 409);
    }

    const branch = await Branch.create({
        branchName: branchName.trim(),
        branchCode: branchCode.trim().toUpperCase(),
        address,
        city,
        state
    });

    return sendSuccess(
        res,
        "Branch created successfully",
        { branch },
        201
    );
});

// ==========================================
// 4. UPDATE BRANCH
// ==========================================

export const updateBranch = asyncHandler(async (req, res) => {
    const { branchId } = req.params;

    const {
        branchName,
        branchCode,
        name,
        code,
        address,
        city,
        state,
        isActive,
        status
    } = req.body;

    const branch = await Branch.findById(branchId);

    if (!branch) {
        throw AppError("Branch not found", 404);
    }

    if (branchName !== undefined || name !== undefined) {
        branch.branchName = String(branchName ?? name).trim();
    }

    if (branchCode !== undefined || code !== undefined) {
        branch.branchCode = String(branchCode ?? code)
            .trim()
            .toUpperCase();
    }

    if (address !== undefined) branch.address = address;
    if (city !== undefined) branch.city = city;
    if (state !== undefined) branch.state = state;

    if (isActive !== undefined) {
        branch.isActive = Boolean(isActive);
    }

    if (status !== undefined) {
        branch.isActive = status === "active";
    }

    await branch.save();

    return sendSuccess(res, "Branch updated successfully", {
        branch
    });
});

// ==========================================
// 5. DELETE BRANCH
// ==========================================

export const deleteBranch = asyncHandler(async (req, res) => {
    const { branchId } = req.params;

    const branch = await Branch.findById(branchId);

    if (!branch) {
        throw AppError("Branch not found", 404);
    }

    // Soft delete: deactivate branch
    branch.isActive = false;

    await branch.save();

    return sendSuccess(
        res,
        "Branch deactivated successfully",
        { branch }
    );
});

// ==========================================
// 6. GET ALL LECTURERS
// ==========================================

export const getAllLecturers = asyncHandler(async (req, res) => {
    const lecturers = await User.find({
        role: "lecturer"
    })
        .select("-passwordHash")
        .populate("branchIds", "branchName branchCode")
        .populate("courseIds", "courseName courseCode")
        .sort({ createdAt: -1 });

    return sendSuccess(res, "Lecturers fetched successfully", {
        count: lecturers.length,
        lecturers
    });
});
// ==========================================
// 7. CREATE LECTURER
// ==========================================

export const createLecturer = asyncHandler(async (req, res) => {
    const {
        name,
        email,
        password
    } = req.body;

    if (!name || !email || !password) {
        throw AppError("Name, email and password are required", 400);
    }

    if (password.length < 8) {
        throw AppError("Password must contain at least 8 characters", 400);
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        throw AppError("Email already registered", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const lecturer = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: "lecturer",
        branchIds: [],
        courseIds: [],
        status: "active",
        mustChangePassword: true
    });

    return sendSuccess(
        res,
        "Lecturer created successfully",
        {
            lecturer: {
                id: lecturer._id,
                name: lecturer.name,
                email: lecturer.email,
                role: lecturer.role,
                branchIds: lecturer.branchIds,
                courseIds: lecturer.courseIds,
                status: lecturer.status
            }
        },
        201
    );
});

// ==========================================
// 8. UPDATE LECTURER
// ==========================================

export const updateLecturer = asyncHandler(async (req, res) => {
    const { lecturerId } = req.params;

    const {
        name,
        email,
        branchIds,
        courseIds,
        status
    } = req.body;

    const lecturer = await User.findOne({
        _id: lecturerId,
        role: "lecturer"
    });

    if (!lecturer) {
        throw AppError("Lecturer not found", 404);
    }

    if (email !== undefined) {
        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: lecturerId }
        });

        if (existingUser) {
            throw AppError("Email already registered", 409);
        }

        lecturer.email = normalizedEmail;
    }

    if (name !== undefined) {
        lecturer.name = name.trim();
    }

    if (branchIds !== undefined) {
        if (!Array.isArray(branchIds)) {
            throw AppError("branchIds must be an array", 400);
        }

        const validBranches = await Branch.countDocuments({
            _id: { $in: branchIds }
        });

        if (validBranches !== new Set(branchIds.map(String)).size) {
            throw AppError("One or more branches are invalid", 400);
        }

        lecturer.branchIds = branchIds;
    }

    if (courseIds !== undefined) {
        if (!Array.isArray(courseIds)) {
            throw AppError("courseIds must be an array", 400);
        }

        const validCourses = await Course.countDocuments({
            _id: { $in: courseIds }
        });

        if (validCourses !== new Set(courseIds.map(String)).size) {
            throw AppError("One or more courses are invalid", 400);
        }

        lecturer.courseIds = courseIds;
    }

    if (status !== undefined) {
        lecturer.status = status;
    }

    await lecturer.save();

    const updatedLecturer = await User.findById(lecturerId)
        .select("-passwordHash")
        .populate("branchIds", "branchName branchCode")
        .populate("courseIds", "courseName courseCode");

    return sendSuccess(res, "Lecturer updated successfully", {
        lecturer: updatedLecturer
    });
});
// ==========================================
// 9. DELETE LECTURER
// ==========================================

export const deleteLecturer = asyncHandler(async (req, res) => {
    const { lecturerId } = req.params;

    const lecturer = await User.findOne({
        _id: lecturerId,
        role: "lecturer"
    });

    if (!lecturer) {
        throw AppError("Lecturer not found", 404);
    }

    // Deactivate instead of permanently deleting
    lecturer.status = "inactive";

    await lecturer.save();

    return sendSuccess(
        res,
        "Lecturer deactivated successfully"
    );
});

// ==========================================
// 10. GET ALL REGISTER ADMINS
// ==========================================

export const getAllRegisterAdmins = asyncHandler(async (req, res) => {
    const registerAdmins = await User.find({
        role: "register_admin"
    })
        .select("-passwordHash")
        .populate("branchIds", "branchName branchCode")
        .sort({ createdAt: -1 });

    return sendSuccess(
        res,
        "Register admins fetched successfully",
        {
            count: registerAdmins.length,
            registerAdmins
        }
    );
});

// ==========================================
// 11. CREATE REGISTER ADMIN
// ==========================================

export const createRegisterAdmin = asyncHandler(async (req, res) => {
    const {
        name,
        email,
        password,
        branchIds
    } = req.body;

    if (!name || !email || !password) {
        throw AppError(
            "Name, email and password are required",
            400
        );
    }

    if (password.length < 8) {
        throw AppError(
            "Password must contain at least 8 characters",
            400
        );
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        throw AppError("Email already registered", 409);
    }

    if (branchIds?.length) {
        const validBranches = await Branch.countDocuments({
            _id: { $in: branchIds }
        });

        if (
            validBranches !==
            new Set(branchIds.map(String)).size
        ) {
            throw AppError("One or more branches are invalid", 400);
        }
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const registerAdmin = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        role: "register_admin",
        branchIds: branchIds || [],
        status: "active",
        mustChangePassword: true
    });

    return sendSuccess(
        res,
        "Register admin created successfully",
        {
            registerAdmin: {
                id: registerAdmin._id,
                name: registerAdmin.name,
                email: registerAdmin.email,
                role: registerAdmin.role,
                branchIds: registerAdmin.branchIds,
                status: registerAdmin.status
            }
        },
        201
    );
});

// ==========================================
// 12. UPDATE REGISTER ADMIN
// ==========================================

export const updateRegisterAdmin = asyncHandler(async (req, res) => {
    const { adminId } = req.params;

    const {
        name,
        email,
        branchIds,
        status
    } = req.body;

    const registerAdmin = await User.findOne({
        _id: adminId,
        role: "register_admin"
    });

    if (!registerAdmin) {
        throw AppError("Register admin not found", 404);
    }

    if (email !== undefined) {
        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: adminId }
        });

        if (existingUser) {
            throw AppError("Email already registered", 409);
        }

        registerAdmin.email = normalizedEmail;
    }

    if (name !== undefined) {
        registerAdmin.name = name.trim();
    }

    if (branchIds !== undefined) {
        const validBranches = await Branch.countDocuments({
            _id: { $in: branchIds }
        });

        if (
            validBranches !==
            new Set(branchIds.map(String)).size
        ) {
            throw AppError("One or more branches are invalid", 400);
        }

        registerAdmin.branchIds = branchIds;
    }

    if (status !== undefined) {
        registerAdmin.status = status;
    }

    await registerAdmin.save();

    return sendSuccess(
        res,
        "Register admin updated successfully",
        { registerAdmin }
    );
});

// ==========================================
// 13. DELETE REGISTER ADMIN
// ==========================================

export const deleteRegisterAdmin = asyncHandler(async (req, res) => {
    const { adminId } = req.params;

    const registerAdmin = await User.findOne({
        _id: adminId,
        role: "register_admin"
    });

    if (!registerAdmin) {
        throw AppError("Register admin not found", 404);
    }

    // Deactivate instead of permanently deleting
    registerAdmin.status = "inactive";

    await registerAdmin.save();

    return sendSuccess(
        res,
        "Register admin deactivated successfully"
    );
});

// ==========================================
// 14. DASHBOARD ALIAS
// ==========================================

export const getDashboard = getAdminDashboard;

// ==========================================
// 15. ASSIGN LECTURER TO BATCH
// ==========================================



export const assignLecturer = asyncHandler(async (req, res) => {
    const {
        lecturerId,
        branchId,
        courseId
    } = req.body;

    if (!lecturerId || !branchId || !courseId) {
        throw AppError(
            "Lecturer ID, Branch ID and Course ID are required",
            400
        );
    }

    // Validate ObjectIds
    if (
        !validateId(String(lecturerId)) ||
        !validateId(String(branchId)) ||
        !validateId(String(courseId))
    ) {
        throw AppError("Invalid Lecturer, Branch or Course ID", 400);
    }

    // Check active lecturer
    const lecturer = await User.findOne({
        _id: lecturerId,
        role: "lecturer",
        status: "active"
    });

    if (!lecturer) {
        throw AppError("Active lecturer not found", 404);
    }

    // Check active branch
    const branch = await Branch.findOne({
        _id: branchId,
        isActive: true
    });

    if (!branch) {
        throw AppError("Active branch not found", 404);
    }

    // Check active course belongs to selected branch
    const course = await Course.findOne({
        _id: courseId,
        branch: branchId,
        isActive: true
    });

    if (!course) {
        throw AppError(
            "Active course not found in the selected branch",
            404
        );
    }

    // Assign branch and course
    await User.updateOne(
        { _id: lecturerId },
        {
            $addToSet: {
                branchIds: branchId,
                courseIds: courseId
            }
        }
    );

    const updatedLecturer = await User.findById(lecturerId)
        .select("-passwordHash")
        .populate("branchIds", "branchName branchCode")
        .populate("courseIds", "courseName courseCode");

    return sendSuccess(
        res,
        "Branch and course assigned to lecturer successfully",
        {
            lecturer: updatedLecturer
        }
    );
});



// ==========================================
// 16. ASSIGN REGISTER ADMIN TO BRANCH
// ==========================================

export const assignRegisterAdmin = asyncHandler(async (req, res) => {
    const { registerAdminId, branchId } = req.body;

    if (!registerAdminId || !branchId) {
        throw AppError(
            "Register Admin ID and Branch ID are required",
            400
        );
    }

    const registerAdmin = await User.findOne({
        _id: registerAdminId,
        role: "register_admin",
        status: "active"
    });

    if (!registerAdmin) {
        throw AppError("Register Admin not found", 404);
    }

    const branch = await Branch.findById(branchId);

    if (!branch) {
        throw AppError("Branch not found", 404);
    }

    await User.updateOne(
        { _id: registerAdminId },
        { $addToSet: { branchIds: branchId } }
    );

    const updatedAdmin = await User.findById(registerAdminId)
        .select("-passwordHash")
        .populate("branchIds");

    return sendSuccess(
        res,
        "Register Admin assigned successfully",
        { registerAdmin: updatedAdmin }
    );
});