import {rateLimit} from "express-rate-limit";

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    message: {
        success: false,
        message: "Too many login attempts. Try again later."
    },
    standardHeaders: "draft-7",
    legacyHeaders: false
});

export const qrLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 10,
    message: {
        success: false,
        message: "Too many QR requests. Try again later."
    },
    standardHeaders: "draft-7",
    legacyHeaders: false
});

export const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    },
    standardHeaders: "draft-7",
    legacyHeaders: false
});