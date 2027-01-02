
import mongoose from "mongoose";

import FeedbackForm from "../models/FeedbackForm.js";
import FeedbackResponse from "../models/FeedbackResponse.js";
import Enrollment from "../models/Enrollment.js";
import Batch from "../models/Batch.js";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// ========================================
// CREATE FEEDBACK FORM
// ========================================
export const createFeedbackForm = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    const {
        title,
        description,
        targetBatches,
        questions,
        isAnonymous,
        startDate,
        endDate
    } = req.body;

    if (!title?.trim()) {
        throw AppError("Feedback title is required");
    }

    if (!Array.isArray(targetBatches) || targetBatches.length === 0) {
        throw AppError("Select at least one target batch");
    }

    if (!Array.isArray(questions) || questions.length === 0) {
        throw AppError("At least one question is required");
    }

    // CHECK DUPLICATE BATCH IDS
    const uniqueBatchIds = new Set(targetBatches.map(String));

    if (uniqueBatchIds.size !== targetBatches.length) {
        throw AppError("Duplicate target batches are not allowed");
    }

    // VALIDATE BATCH ID FORMAT
    for (const batchId of targetBatches) {
        if (!mongoose.Types.ObjectId.isValid(batchId)) {
            throw AppError("Invalid batch ID");
        }
    }

    // VALIDATE QUESTION TYPES AND OPTIONS
    for (const question of questions) {

        if (!question.question?.trim()) {
            throw AppError("Question text is required");
        }

        const allowedTypes = [
            "text",
            "rating",
            "multiple_choice"
        ];

        if (!allowedTypes.includes(question.questionType || "text")) {
            throw AppError("Invalid question type");
        }

        if (question.questionType === "multiple_choice") {

            if (
                !Array.isArray(question.options) ||
                question.options.length < 2
            ) {
                throw AppError(
                    "Multiple choice questions need at least two options"
                );
            }

            if (
                question.options.some(
                    option => typeof option !== "string" || !option.trim()
                )
            ) {
                throw AppError("Multiple choice options cannot be empty");
            }

            const uniqueOptions = new Set(
                question.options.map(option => option.trim().toLowerCase())
            );

            if (uniqueOptions.size !== question.options.length) {
                throw AppError("Duplicate question options are not allowed");
            }
        }
    }

    // VALIDATE DATES
    const parsedStartDate = startDate ? new Date(startDate) : null;
    const parsedEndDate = endDate ? new Date(endDate) : null;

    if (parsedStartDate && Number.isNaN(parsedStartDate.getTime())) {
        throw AppError("Invalid start date");
    }

    if (parsedEndDate && Number.isNaN(parsedEndDate.getTime())) {
        throw AppError("Invalid end date");
    }

    if (
        parsedStartDate &&
        parsedEndDate &&
        parsedStartDate > parsedEndDate
    ) {
        throw AppError("Start date cannot be after end date");
    }

    // VALIDATE REGISTER ADMIN BATCH ACCESS
    if (req.user.role === "register_admin") {

        const batches = await Batch.find({
            _id: { $in: targetBatches },
            branch: { $in: req.user.branchIds || [] },
            isActive: true
        }).select("_id");

        const allowedBatchIds = new Set(
            batches.map(batch => String(batch._id))
        );

        if (allowedBatchIds.size !== uniqueBatchIds.size) {
            throw AppError(
                "One or more batches are outside your branch or inactive",
                403
            );
        }
    } else {

        // ADMIN: CHECK THAT ALL SELECTED BATCHES EXIST AND ARE ACTIVE
        const batches = await Batch.find({
            _id: { $in: targetBatches },
            isActive: true
        }).select("_id");

        if (batches.length !== uniqueBatchIds.size) {
            throw AppError("One or more batches are invalid or inactive");
        }
    }

    const form = await FeedbackForm.create({
        title: title.trim(),
        description,
        createdBy: req.user.id,
        targetBatches,
        questions,
        isAnonymous: isAnonymous ?? false,
        startDate: parsedStartDate,
        endDate: parsedEndDate,
        isPublished: false
    });

    return sendSuccess(
        res,
        "Feedback form created successfully",
        { form },
        201
    );
});


// ========================================
// PUBLISH FEEDBACK FORM
// ========================================
export const publishFeedbackForm = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw AppError("Invalid feedback form ID");
    }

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

    if (form.isPublished) {
        throw AppError("Feedback form is already published");
    }

    if (!form.targetBatches?.length) {
        throw AppError("Feedback form has no target batches");
    }

    if (!form.questions?.length) {
        throw AppError("Feedback form has no questions");
    }

    const now = new Date();

    if (form.endDate && form.endDate < now) {
        throw AppError("Cannot publish a feedback form with an expired end date");
    }

    form.isPublished = true;

    await form.save();

    return sendSuccess(
        res,
        "Feedback form published successfully",
        { form }
    );
});


// ========================================
// GET FEEDBACK FORMS
// ========================================
export const getFeedbackForms = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin", "student"]);

    // ADMIN: GET ALL FORMS
    if (req.user.role === "admin") {

        const forms = await FeedbackForm.find()
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        return sendSuccess(
            res,
            "All feedback forms fetched successfully",
            { forms }
        );
    }

    // REGISTER ADMIN: GET OWN FORMS
    if (req.user.role === "register_admin") {

        const forms = await FeedbackForm.find({
            createdBy: req.user.id
        }).sort({ createdAt: -1 });

        return sendSuccess(
            res,
            "Your feedback forms fetched successfully",
            { forms }
        );
    }

    // STUDENT: GET FORMS FOR ACTIVE ENROLLED BATCHES
    const enrollments = await Enrollment.find({
        student: req.user.id,
        status: "active"
    }).select("batch");

    const batchIds = enrollments.map(enrollment => enrollment.batch);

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
    }).sort({ createdAt: -1 });

    return sendSuccess(
        res,
        "Feedback forms fetched successfully",
        { forms }
    );
});


// ========================================
// SUBMIT FEEDBACK
// ========================================
export const submitFeedback = asyncHandler(async (req, res) => {

    requireRoles(req, ["student"]);

    const { answers } = req.body;

    // FORM ID COMES FROM URL PARAMETER
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw AppError("Invalid feedback form ID");
    }

    const form = await FeedbackForm.findById(req.params.id);

    if (!form || !form.isPublished) {
        throw AppError("Feedback form unavailable", 404);
    }

    // CHECK SUBMISSION PERIOD
    const now = new Date();

    if (
        (form.startDate && now < form.startDate) ||
        (form.endDate && now > form.endDate)
    ) {
        throw AppError("Feedback submission period is closed");
    }

    // CHECK STUDENT ENROLLMENT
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

    // CHECK ALL QUESTION IDS
    const validQuestionIds = new Set(
        form.questions.map(question => String(question._id))
    );

    const submittedIds = new Set();

    for (const item of answers) {

        if (!item || !item.questionId) {
            throw AppError("Every answer must contain a questionId");
        }

        if (!mongoose.Types.ObjectId.isValid(item.questionId)) {
            throw AppError("Invalid question ID");
        }

        const questionId = String(item.questionId);

        if (!validQuestionIds.has(questionId)) {
            throw AppError("Invalid feedback question");
        }

        if (submittedIds.has(questionId)) {
            throw AppError("Duplicate question answer");
        }

        if (
            item.answer === undefined ||
            item.answer === null ||
            (typeof item.answer === "string" && !item.answer.trim())
        ) {
            throw AppError("All questions must have answers");
        }

        const question = form.questions.find(
            q => String(q._id) === questionId
        );

        // TEXT VALIDATION
        if (question.questionType === "text") {

            if (typeof item.answer !== "string") {
                throw AppError("Text question requires a text answer");
            }
        }

        // RATING VALIDATION
        if (question.questionType === "rating") {

            if (
                typeof item.answer !== "number" ||
                !Number.isInteger(item.answer) ||
                item.answer < 1 ||
                item.answer > 5
            ) {
                throw AppError("Rating must be a number between 1 and 5");
            }
        }

        // MULTIPLE CHOICE VALIDATION
        if (question.questionType === "multiple_choice") {

            if (
                typeof item.answer !== "string" ||
                !question.options.includes(item.answer)
            ) {
                throw AppError("Invalid multiple choice answer");
            }
        }

        submittedIds.add(questionId);
    }

    if (submittedIds.size !== form.questions.length) {
        throw AppError("Please answer all feedback questions");
    }

    // PREVENT DUPLICATE NON-ANONYMOUS SUBMISSION
    if (!form.isAnonymous) {

        const existingResponse = await FeedbackResponse.findOne({
            feedbackForm: form._id,
            student: req.user.id
        });

        if (existingResponse) {
            throw AppError(
                "You have already submitted this feedback",
                409
            );
        }
    }

    // SAVE RESPONSE
    const response = await FeedbackResponse.create({
        feedbackForm: form._id,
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


// ========================================
// GET FEEDBACK RESPONSES
// ========================================
export const getFeedbackResponses = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw AppError("Invalid feedback form ID");
    }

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

    let query = FeedbackResponse.find({
        feedbackForm: form._id
    });

    // HIDE STUDENT IDENTITY FOR ANONYMOUS FORMS
    if (!form.isAnonymous) {
        query = query.populate("student", "name email");
    }

    const responses = await query.sort({ submittedAt: -1 });

    return sendSuccess(
        res,
        "Feedback responses fetched successfully",
        { responses }
    );
});


// ========================================
// DELETE FEEDBACK FORM
// ========================================
export const deleteFeedbackForm = asyncHandler(async (req, res) => {

    requireRoles(req, ["admin", "register_admin"]);

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        throw AppError("Invalid feedback form ID");
    }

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

    return sendSuccess(
        res,
        "Feedback form deleted successfully"
    );
});
