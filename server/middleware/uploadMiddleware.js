
import multer from "multer";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
        "video/mp4",
        "video/webm"
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        return cb(
            new Error("Unsupported file type."),
            false
        );
    }

    cb(null, true);
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 100 * 1024 * 1024,
        files: 5
    }
});

export const uploadKyc = upload.array("documents", 5);

export const uploadRecording = upload.single("recording");

export const uploadAssignment = upload.array("files", 5);

export default upload;
