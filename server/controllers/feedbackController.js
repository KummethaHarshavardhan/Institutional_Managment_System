import FeedbackForm from "../models/FeedbackForm.js";
import FeedbackResponse from "../models/FeedbackResponse.js";
import Enrollment from "../models/Enrollment.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// CREATE FEEDBACK FORM
export const createFeedbackForm = asyncHandler(async (req, res) => {

    requireRoles(req, ["register_admin", "admin"]);

    const {
        title,
        description,
        targetBatches,
        questions,
        isAnonymous,
        startDate,
        endDate
    } = req.body;

    if (!title || !questions?.length) {
        throw AppError("Title and questions are required");
    }

    if (req.user.role === "register_admin") {
        const enrollments = await Enrollment.find({
            batch: { $in: targetBatches || [] },
            branch: { $in: req.user.branchIds }
        });

        const allowedBatches = new Set(
            enrollments.map(e => String(e.batch))
        );

        if (
            (targetBatches || []).some(
                id => !allowedBatches.has(String(id))
            )
        ) {
            throw AppError("One or more batches are outside your branch");
        }
    }

    const form = await FeedbackForm.create({
        title,
        description,
        createdBy: req.user.id,
        targetBatches,
        questions,
        isAnonymous,
        startDate,
        endDate,
        isPublished: false
    });

    return sendSuccess(
        res,
        "Feedback form created",
        { form },
        201
    );
});

// PUBLISH FEEDBACK FORM
export const publishFeedbackForm = asyncHandler(async (req, res) => {

    requireRoles(req, ["register_admin", "admin"]);

    const form = await FeedbackForm.findById(req.params.id);

    if (!form) {
        throw AppError("Feedback form not found", 404);
    }

    if (
        req.user.role === "register_admin" &&
        String(form.createdBy) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    form.isPublished = true;
    await form.save();

    return sendSuccess(res, "Feedback form published", {
        form
    });
});

// STUDENT VIEWS FEEDBACK FORMS
export const getFeedbackForms = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const enrollments = await Enrollment.find({
        student: req.user.id,
        status: "active"
    }).select("batch");

    const batchIds = enrollments.map(e => e.batch);

    const now = new Date();

    const forms = await FeedbackForm.find({
        targetBatches: { $in: batchIds },
        isPublished: true,
        $and: [
            {
                $or: [
                    { startDate: null },
                    { startDate: { $lte: now } }
                ]
            },
            {
                $or: [
                    { endDate: null },
                    { endDate: { $gte: now } }
                ]
            }
        ]
    });

    return sendSuccess(res, "Feedback forms fetched", {
        forms
    });
});

// SUBMIT FEEDBACK
export const submitFeedback = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const { feedbackFormId, answers } = req.body;

    const form = await FeedbackForm.findById(feedbackFormId);

    if (!form || !form.isPublished) {
        throw AppError("Feedback form unavailable", 404);
    }

    const now = new Date();

    if (
        (form.startDate && now < form.startDate) ||
        (form.endDate && now > form.endDate)
    ) {
        throw AppError("Feedback submission period is closed");
    }

    const enrollment = await Enrollment.findOne({
        student: req.user.id,
        batch: { $in: form.targetBatches },
        status: "active"
    });

    if (!enrollment) {
        throw AppError("You are not eligible for this feedback form", 403);
    }

    if (!Array.isArray(answers)) {
        throw AppError("Answers must be an array");
    }

    const validQuestionIds = new Set(
        form.questions.map(q => String(q._id))
    );

    const submittedIds = new Set();

    for (const item of answers) {
        const questionId = String(item.questionId);

        if (!validQuestionIds.has(questionId)) {
            throw AppError("Invalid feedback question");
        }

        if (submittedIds.has(questionId)) {
            throw AppError("Duplicate question answer");
        }

        submittedIds.add(questionId);
    }

    if (submittedIds.size !== form.questions.length) {
        throw AppError("Please answer all feedback questions");
    }

    // Anonymous feedback does not store student identity.
    const response = await FeedbackResponse.create({
        feedbackForm: feedbackFormId,
        student: form.isAnonymous ? undefined : req.user.id,
        answers
    });

    return sendSuccess(
        res,
        "Feedback submitted successfully",
        { response },
        201
    );
});

// ADMIN VIEWS FEEDBACK RESPONSES
export const getFeedbackResponses = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    const form = await FeedbackForm.findById(req.params.formId);

    if (!form) {
        throw AppError("Feedback form not found", 404);
    }

    if (
        req.user.role === "register_admin" &&
        String(form.createdBy) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    const responses = await FeedbackResponse.find({
        feedbackForm: form._id
    }).populate(
        form.isAnonymous ? [] : {
            path: "student",
            select: "name email"
        }
    );

    return sendSuccess(res, "Feedback responses fetched", {
        responses
    });
});

// DELETE FEEDBACK FORM
export const deleteFeedbackForm = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    const form = await FeedbackForm.findById(req.params.id);

    if (!form) {
        throw AppError("Feedback form not found", 404);
    }

    if (
        req.user.role === "register_admin" &&
        String(form.createdBy) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    await FeedbackResponse.deleteMany({
        feedbackForm: form._id
    });

    await form.deleteOne();

    return sendSuccess(res, "Feedback form deleted");
});

