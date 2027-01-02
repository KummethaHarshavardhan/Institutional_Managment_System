import Recording from "../models/Recording.js";
import Batch from "../models/Batch.js";
import Enrollment from "../models/Enrollment.js";

import fs from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

import {
    asyncHandler,
    AppError,
    requireRoles,
    sendSuccess
} from "../utils/controllerUtils.js";

// SAVE RECORDING FILE LOCALLY
const saveRecordingFile = async (file) => {

    const uploadDirectory = path.join(
        process.cwd(),
        "uploads",
        "recordings"
    );

    await fs.mkdir(uploadDirectory, { recursive: true });

    const extension = path.extname(file.originalname);
    const fileName = `${randomUUID()}${extension}`;

    const filePath = path.join(uploadDirectory, fileName);

    await fs.writeFile(filePath, file.buffer);

    return {
        videoUrl: `/uploads/recordings/${fileName}`,
        storageKey: fileName
    };
};


// CREATE RECORDING
export const createRecording = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer"]);

    const {
        title,
        description,
        course,
        batch,
        videoUrl,
        storageKey,
        duration
    } = req.body;

    if (!title || !course || !batch) {
        throw AppError("Required recording details are missing");
    }

    const batchData = await Batch.findOne({
        _id: batch,
        course,
        lecturers: req.user.id
    });

    if (!batchData) {
        throw AppError("You are not assigned to this batch", 403);
    }

    let finalVideoUrl = videoUrl;
    let finalStorageKey = storageKey;

    // If a video file is uploaded, save it locally.
    if (req.file) {

        const savedFile = await saveRecordingFile(req.file);

        finalVideoUrl = savedFile.videoUrl;
        finalStorageKey = savedFile.storageKey;
    }

    if (!finalVideoUrl) {
        throw AppError("Recording video file or video URL is required");
    }

    const recording = await Recording.create({
        title,
        description,
        course,
        batch,
        lecturer: req.user.id,
        videoUrl: finalVideoUrl,
        storageKey: finalStorageKey,
        duration,
        isPublished: false
    });

    return sendSuccess(
        res,
        "Recording uploaded successfully",
        { recording },
        201
    );
});


// PUBLISH RECORDING
export const publishRecording = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const recording = await Recording.findById(req.params.id);

    if (!recording) {
        throw AppError("Recording not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(recording.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    recording.isPublished = true;

    await recording.save();

    return sendSuccess(res, "Recording published", {
        recording
    });
});


// GET ALL RECORDINGS
export const getRecordings = asyncHandler(async (req, res) => {

    requireRoles(req, ["student", "lecturer", "admin"]);

    const filter = {};

    if (req.user.role === "student") {

        const enrollments = await Enrollment.find({
            student: req.user.id,
            status: "active"
        }).select("batch");

        const enrolledBatchIds = enrollments.map(e => e.batch);

        filter.batch = {
            $in: enrolledBatchIds
        };

        filter.isPublished = true;
    }

    if (req.user.role === "lecturer") {
        filter.lecturer = req.user.id;
    }

    if (req.query.batch) {

        if (req.user.role === "student") {

            const allowedBatch = filter.batch.$in.some(
                id => String(id) === String(req.query.batch)
            );

            if (!allowedBatch) {
                throw AppError("You are not enrolled in this batch", 403);
            }
        }

        filter.batch = req.query.batch;
    }

    const recordings = await Recording.find(filter)
        .populate("course", "courseName")
        .populate("batch", "batchName")
        .populate("lecturer", "name");

    return sendSuccess(res, "Recordings fetched", {
        recordings
    });
});


// GET RECORDING BY ID
export const getRecordingById = asyncHandler(async (req, res) => {

    requireRoles(req, ["student", "lecturer", "admin"]);

    const recording = await Recording.findById(req.params.id)
        .populate("course", "courseName")
        .populate("batch", "batchName")
        .populate("lecturer", "name email");

    if (!recording) {
        throw AppError("Recording not found", 404);
    }

    // Student can only access published recordings
    // from batches in which they are enrolled.
    if (req.user.role === "student") {

        if (!recording.isPublished) {
            throw AppError("Recording is not published", 403);
        }

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            batch: recording.batch._id,
            status: "active"
        });

        if (!enrollment) {
            throw AppError("You are not enrolled in this batch", 403);
        }
    }

    // Lecturer can only access their own recordings.
    if (
        req.user.role === "lecturer" &&
        String(recording.lecturer._id) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    return sendSuccess(res, "Recording fetched", {
        recording
    });
});


// UPDATE RECORDING
export const updateRecording = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const recording = await Recording.findById(req.params.id);

    if (!recording) {
        throw AppError("Recording not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(recording.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    const allowedFields = [
        "title",
        "description",
        "duration"
    ];

    allowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            recording[field] = req.body[field];
        }
    });

    await recording.save();

    return sendSuccess(res, "Recording updated", {
        recording
    });
});


// DELETE RECORDING
export const deleteRecording = asyncHandler(async (req, res) => {

    requireRoles(req, ["lecturer", "admin"]);

    const recording = await Recording.findById(req.params.id);

    if (!recording) {
        throw AppError("Recording not found", 404);
    }

    if (
        req.user.role === "lecturer" &&
        String(recording.lecturer) !== String(req.user.id)
    ) {
        throw AppError("Access denied", 403);
    }

    // Delete local video file if it was stored locally.
    if (recording.storageKey) {

        const filePath = path.join(
            process.cwd(),
            "uploads",
            "recordings",
            path.basename(recording.storageKey)
        );

        try {
            await fs.unlink(filePath);
        } catch (error) {
            if (error.code !== "ENOENT") {
                throw error;
            }
        }
    }

    await recording.deleteOne();

    return sendSuccess(res, "Recording deleted");
});