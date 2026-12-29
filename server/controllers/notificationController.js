import Notification from "../models/Notification.js";

import {
    asyncHandler,
    AppError,
    sendSuccess
} from "../utils/controllerUtils.js";

// CREATE NOTIFICATION
export const createNotification = async ({
    recipient,
    sender,
    title,
    message,
    type,
    relatedId,
    relatedModel,
    link
}) => {

    const notification = await Notification.create({
        recipient,
        sender,
        title,
        message,
        type,
        relatedId,
        relatedModel,
        link
    });

    return notification;
};

// GET MY NOTIFICATIONS
export const getNotifications = asyncHandler(async (req, res) => {

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

    const filter = {
        recipient: req.user.id
    };

    if (req.query.isRead !== undefined) {
        filter.isRead = req.query.isRead === "true";
    }

    const [notifications, total, unreadCount] = await Promise.all([
        Notification.find(filter)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit),

        Notification.countDocuments(filter),

        Notification.countDocuments({
            recipient: req.user.id,
            isRead: false
        })
    ]);

    return sendSuccess(res, "Notifications fetched", {
        notifications,
        total,
        unreadCount,
        page,
        totalPages: Math.ceil(total / limit)
    });
});

// MARK ONE NOTIFICATION AS READ
export const markNotificationRead = asyncHandler(async (req, res) => {

    const notification = await Notification.findOne({
        _id: req.params.id,
        recipient: req.user.id
    });

    if (!notification) {
        throw AppError("Notification not found", 404);
    }

    notification.isRead = true;
    notification.readAt = new Date();

    await notification.save();

    return sendSuccess(res, "Notification marked as read", {
        notification
    });
});

// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsRead = asyncHandler(async (req, res) => {

    await Notification.updateMany(
        {
            recipient: req.user.id,
            isRead: false
        },
        {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        }
    );

    return sendSuccess(res, "All notifications marked as read");
});

// DELETE NOTIFICATION
export const deleteNotification = asyncHandler(async (req, res) => {

    const notification = await Notification.findOneAndDelete({
        _id: req.params.id,
        recipient: req.user.id
    });

    if (!notification) {
        throw AppError("Notification not found", 404);
    }

    return sendSuccess(res, "Notification deleted");
});

export const markAllAsRead = markAllNotificationsRead;
export const markAsRead = markNotificationRead;