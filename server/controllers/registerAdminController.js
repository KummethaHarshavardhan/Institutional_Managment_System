
import User from "../models/User.js";
import Branch from "../models/Branch.js";
import Course from "../models/Course.js";
import Batch from "../models/Batch.js";
import Enrollment from "../models/Enrollment.js";
import KYC from "../models/KycDocument.js";
import bcrypt from "bcryptjs";

import {
    asyncHandler,
    AppError,
    sendSuccess,
    validateId,
    canManageBranch
} from "../utils/controllerUtils.js";

// Check whether a student belongs to a branch managed by this Register Admin
const checkStudentAccess = async (req, studentId) => {
    const enrollment = await Enrollment.findOne({
        student: studentId,
        branch: { $in: req.user.branchIds }
    });

    if (!enrollment) {
        throw AppError("You cannot access this student", 403);
    }

    return enrollment;
};


// 1. Add Student
export const addStudent = asyncHandler(async (req, res) => {
    const {
        name,
        email,
        password,
        branchId,
        courseId,
        batchId,
        phone
    } = req.body;

    if (!name || !email || !password) {
        throw AppError("Name, email and password are required", 400);
    }

    if (!branchId || !courseId || !batchId) {
        throw AppError(
            "Branch ID, Course ID and Batch ID are required",
            400
        );
    }

    // Validate IDs
    if (
        !validateId(String(branchId)) ||
        !validateId(String(courseId)) ||
        !validateId(String(batchId))
    ) {
        throw AppError("Invalid Branch, Course or Batch ID", 400);
    }

    // Check Register Admin branch permission
    if (!canManageBranch(req, branchId)) {
        throw AppError(
            "You can only assign students to your own branch",
            403
        );
    }

    // Check branch
    const branch = await Branch.findById(branchId);

    if (!branch) {
        throw AppError("Branch does not exist", 404);
    }

    // Check course belongs to selected branch
    const course = await Course.findOne({
        _id: courseId,
        branch: branchId,
        isActive: true
    });

    if (!course) {
        throw AppError(
            "Course does not exist or does not belong to this branch",
            400
        );
    }

    // Check batch belongs to selected branch and course
    const batch = await Batch.findOne({
        _id: batchId,
        branch: branchId,
        course: courseId,
        isActive: true
    });

    if (!batch) {
        throw AppError(
            "Batch does not belong to the selected branch and course, or is inactive",
            400
        );
    }

    // Check duplicate email
    const existingUser = await User.findOne({
        email: email.toLowerCase()
    });

    if (existingUser) {
        throw AppError("Student email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Create student
    const student = await User.create({
        name,
        email: email.toLowerCase(),
        passwordHash,
        phone,
        branchIds: [branchId],
        role: "student",
        status: "active",
        mustChangePassword: true,
        createdBy: req.user.id
    });

    // Create student enrollment
    try {
        await Enrollment.create({
            student: student._id,
            branch: branchId,
            course: courseId,
            batch: batchId,
            status: "active"
        });
    } catch (error) {
        // Avoid keeping a student account without its enrollment
        await User.findByIdAndDelete(student._id);
        throw error;
    }

    const createdStudent = await User.findById(student._id)
        .select("-passwordHash");

    return sendSuccess(
        res,
        "Student created and enrolled successfully",
        { student: createdStudent },
        201
    );
});


// 2. Get Students With Filters
export const getStudents = asyncHandler(async (req, res) => {
    const { batchId, branchId, courseId } = req.query;

    // Validate supplied IDs
    if (
        (batchId && !validateId(String(batchId))) ||
        (branchId && !validateId(String(branchId))) ||
        (courseId && !validateId(String(courseId)))
    ) {
        throw AppError("Invalid filter ID", 400);
    }

    // Register Admin cannot access another branch
    if (
        branchId &&
        !canManageBranch(req, branchId)
    ) {
        throw AppError(
            "You can only view students from your own branch",
            403
        );
    }

    const enrollmentFilter = {
        branch: branchId
            ? branchId
            : { $in: req.user.branchIds }
    };

    if (batchId) enrollmentFilter.batch = batchId;
    if (courseId) enrollmentFilter.course = courseId;

    const enrollments = await Enrollment.find(enrollmentFilter)
        .populate({
            path: "student",
            match: { role: "student" },
            select: "-passwordHash"
        })
        .populate("branch", "branchName branchCode")
        .populate("course", "courseName courseCode")
        .populate("batch", "batchName batchCode")
        .sort({ createdAt: -1 });

    // Remove null students and duplicate student records
    const studentMap = new Map();

    for (const enrollment of enrollments) {
        if (enrollment.student) {
            const studentId = enrollment.student._id.toString();

            if (!studentMap.has(studentId)) {
                studentMap.set(studentId, {
                    ...enrollment.student.toObject(),
                    enrollment: {
                        branch: enrollment.branch,
                        course: enrollment.course,
                        batch: enrollment.batch,
                        status: enrollment.status
                    }
                });
            }
        }
    }

    const students = Array.from(studentMap.values());

    return sendSuccess(
        res,
        "Students fetched successfully",
        { students }
    );
});


// 3. Get Student By ID
export const getStudentById = asyncHandler(async (req, res) => {
    const student = await User.findOne({
        _id: req.params.id,
        role: "student"
    }).select("-passwordHash");

    if (!student) {
        throw AppError("Student not found", 404);
    }

    await checkStudentAccess(req, student._id);

    const enrollments = await Enrollment.find({
        student: student._id,
        branch: { $in: req.user.branchIds }
    })
        .populate("branch", "branchName branchCode")
        .populate("course", "courseName courseCode")
        .populate("batch", "batchName batchCode");

    return sendSuccess(
        res,
        "Student fetched successfully",
        { student, enrollments }
    );
});


// 4. Update Student
export const updateStudent = asyncHandler(async (req, res) => {
    const {
        name,
        email,
        phone,
        branchIds,
        status
    } = req.body;

    const student = await User.findOne({
        _id: req.params.id,
        role: "student"
    });

    if (!student) {
        throw AppError("Student not found", 404);
    }

    await checkStudentAccess(req, student._id);

    if (email) {
        const existingEmail = await User.findOne({
            email: email.toLowerCase(),
            _id: { $ne: student._id }
        });

        if (existingEmail) {
            throw AppError("Email already exists", 409);
        }

        student.email = email.toLowerCase();
    }

    if (branchIds !== undefined) {
        const newBranchId = Array.isArray(branchIds)
            ? branchIds[0]
            : branchIds;

        if (
            !newBranchId ||
            (Array.isArray(branchIds) && branchIds.length !== 1)
        ) {
            throw AppError(
                "A student must have exactly one branch",
                400
            );
        }

        if (!validateId(String(newBranchId))) {
            throw AppError("Invalid Branch ID", 400);
        }

        if (!canManageBranch(req, newBranchId)) {
            throw AppError(
                "You can only assign students to your own branch",
                403
            );
        }

        const branchExists = await Branch.exists({
            _id: newBranchId
        });

        if (!branchExists) {
            throw AppError("Branch does not exist", 404);
        }

        student.branchIds = [newBranchId];
    }

    if (name !== undefined) student.name = name;
    if (phone !== undefined) student.phone = phone;
    if (status !== undefined) student.status = status;

    await student.save();

    const updatedStudent = await User.findById(student._id)
        .select("-passwordHash");

    return sendSuccess(
        res,
        "Student updated successfully",
        { student: updatedStudent }
    );
});


// 5. Delete Student
export const deleteStudent = asyncHandler(async (req, res) => {
    const student = await User.findOne({
        _id: req.params.id,
        role: "student"
    });

    if (!student) {
        throw AppError("Student not found", 404);
    }

    await checkStudentAccess(req, student._id);

    student.status = "inactive";
    await student.save();

    return sendSuccess(
        res,
        "Student deactivated successfully"
    );
});


// 6. Upload Student KYC
export const uploadKyc = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!req.file) {
        throw AppError("Please upload a KYC document", 400);
    }

    const student = await User.findOne({
        _id: id,
        role: "student"
    });

    if (!student) {
        throw AppError("Student not found", 404);
    }

    await checkStudentAccess(req, student._id);

    const fileUrl = req.file.path;

    const kyc = await KYC.findOneAndUpdate(
        { studentId: id },
        {
            studentId: id,
            fileUrl,
            originalName: req.file.originalname,
            status: "pending"
        },
        {
            new: true,
            upsert: true,
            runValidators: true,
            setDefaultsOnInsert: true
        }
    );

    return sendSuccess(
        res,
        "KYC document uploaded successfully",
        { kyc },
        201
    );
});


// 7. Verify Student KYC
export const verifyKyc = asyncHandler(async (req, res) => {
    const { status, remarks } = req.body;

    if (!["verified", "rejected"].includes(status)) {
        throw AppError(
            "Status must be verified or rejected",
            400
        );
    }

    const student = await User.findOne({
        _id: req.params.id,
        role: "student"
    });

    if (!student) {
        throw AppError("Student not found", 404);
    }

    await checkStudentAccess(req, student._id);

    const kyc = await KYC.findOne({
        studentId: req.params.id
    });

    if (!kyc) {
        throw AppError("KYC document not found", 404);
    }

    kyc.status = status;
    kyc.remarks = remarks || "";
    kyc.reviewedBy = req.user.id;
    kyc.reviewedAt = new Date();

    await kyc.save();

    return sendSuccess(
        res,
        `KYC ${status} successfully`,
        { kyc }
    );
});
