
import User from "../models/User.js";
import Branch from "../models/Branch.js";
import KYC from "../models/KycDocument.js";
import bcrypt from "bcryptjs";

import {
    asyncHandler,
    AppError,
    sendSuccess,
    validateId,
    canManageBranch
} from "../utils/controllerUtils.js";

// 1. Add Student
export const addStudent = asyncHandler(async (req, res) => {
    const {
        name,
        email,
        password,
        branchIds,
        phone
    } = req.body;

    if (!name || !email || !password) {
        throw AppError("Name, email and password are required", 400);
    }

    // Branch is mandatory: each student must have exactly one branch
    const branchId = Array.isArray(branchIds) ? branchIds[0] : branchIds;

    if (!branchId) {
        throw AppError("A branch is required", 400);
    }

    if (Array.isArray(branchIds) && branchIds.length > 1) {
        throw AppError("A student can only be assigned one branch", 400);
    }

    if (!validateId(String(branchId))) {
        throw AppError("Branch ID is invalid", 400);
    }

    const branchExists = await Branch.exists({ _id: branchId });

    if (!branchExists) {
        throw AppError("Branch does not exist", 400);
    }

    // Register admin can only assign a branch they manage
    if (!canManageBranch(req, branchId)) {
        throw AppError("You can only assign students to your own branch", 403);
    }

    const existingUser = await User.findOne({
        email: email.toLowerCase()
    });

    if (existingUser) {
        throw AppError("Student email already exists", 409);
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const student = await User.create({
        name,
        email: email.toLowerCase(),
        passwordHash,
        phone,
        branchIds: [branchId],
        role: "student",
        status: "active",
        mustChangePassword: true
    });

    return sendSuccess(
        res,
        "Student created successfully",
        { student },
        201
    );
});


// 2. Get All Students
export const getStudents = asyncHandler(async (req, res) => {
    const students = await User.find({
        role: "student"
    })
        .select("-passwordHash")
        .sort({ createdAt: -1 });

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

    return sendSuccess(
        res,
        "Student fetched successfully",
        { student }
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

    if (name !== undefined) student.name = name;
    if (phone !== undefined) student.phone = phone;
    if (branchIds !== undefined) student.branchIds = branchIds;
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

    // Soft delete: deactivate the student account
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

    // Assumes multer provides file.path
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
