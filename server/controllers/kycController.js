import KycDocument from "../models/KycDocument.js";
import User from "../models/User.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// STUDENT SUBMITS KYC
export const submitKyc = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const { documentType, fileUrl, storageKey } = req.body;

    if (!documentType || !fileUrl) {
        throw AppError("Document type and file are required");
    }

    const document = await KycDocument.create({
        student: req.user.id,
        documentType,
        fileUrl,
        storageKey
    });

    return sendSuccess(
        res,
        "KYC document submitted",
        { document },
        201
    );
});

// STUDENT VIEWS OWN DOCUMENTS
export const getMyKyc = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const documents = await KycDocument.find({
        student: req.user.id
    });

    return sendSuccess(res, "KYC documents fetched", {
        documents
    });
});

// REGISTER ADMIN VIEWS PENDING KYC
export const getPendingKyc = asyncHandler(async (req, res) => {

    requireRoles(req, ["register_admin", "admin"]);

    const filter = { status: "pending" };

    if (req.user.role === "register_admin") {
        const students = await User.find({
            role: "student",
            branchIds: { $in: req.user.branchIds }
        }).select("_id");

        filter.student = {
            $in: students.map(s => s._id)
        };
    }

    const documents = await KycDocument.find(filter)
        .populate("student", "name email branchIds")
        .sort({ createdAt: 1 });

    return sendSuccess(res, "Pending KYC documents fetched", {
        documents
    });
});

// APPROVE OR REJECT KYC
export const reviewKyc = asyncHandler(async (req, res) => {

    requireRoles(req, ["register_admin", "admin"]);

    const { status, rejectionReason } = req.body;

    if (!["approved", "rejected"].includes(status)) {
        throw AppError("Invalid KYC status");
    }

    const document = await KycDocument.findById(req.params.id)
        .populate("student");

    if (!document) {
        throw AppError("Document not found", 404);
    }

    if (req.user.role === "register_admin") {
        const studentBranches = document.student.branchIds || [];

        const allowed = studentBranches.some(
            id => req.user.branchIds.some(
                branchId => String(branchId) === String(id)
            )
        );

        if (!allowed) {
            throw AppError("Student belongs to another branch", 403);
        }
    }

    document.status = status;
    document.reviewedBy = req.user.id;
    document.reviewedAt = new Date();
    document.rejectionReason =
        status === "rejected" ? rejectionReason : undefined;

    await document.save();

    return sendSuccess(res, "KYC reviewed successfully", {
        document
    });
});