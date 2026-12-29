import AuditLog from "../models/AuditLog.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// CREATE AUDIT LOG
export const createAuditLog = async ({
    actor,
    action,
    entityType,
    entityId,
    details,
    ipAddress
}) => {

    const log = await AuditLog.create({
        actor,
        action,
        entityType,
        entityId,
        details,
        ipAddress
    });

    return log;
};

// ADMIN VIEWS AUDIT LOGS
export const getAuditLogs = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const filter = {};

    if (req.query.actor) {
        filter.actor = req.query.actor;
    }

    if (req.query.action) {
        filter.action = req.query.action;
    }

    if (req.query.entityType) {
        filter.entityType = req.query.entityType;
    }

    const [logs, total] = await Promise.all([
        AuditLog.find(filter)
            .populate("actor", "name email role")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit),

        AuditLog.countDocuments(filter)
    ]);

    return sendSuccess(res, "Audit logs fetched", {
        logs,
        total,
        page,
        totalPages: Math.ceil(total / limit)
    });
});

// GET SINGLE AUDIT LOG
export const getAuditLogById = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin"]);

    const log = await AuditLog.findById(req.params.id)
        .populate("actor", "name email role");

    if (!log) {
        throw AppError("Audit log not found", 404);
    }

    return sendSuccess(res, "Audit log fetched", { log });
});

