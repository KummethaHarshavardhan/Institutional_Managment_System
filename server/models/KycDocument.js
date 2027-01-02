import mongoose from "mongoose";

const kycDocumentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    documentType: {
      type: String,
      enum: [
        "aadhaar",
        "education_certificate",
        "photo",
        "other"
      ],
      required: true
    },

    fileUrl: {
      type: String,
      required: true
    },

    storageKey: String,

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    reviewedAt: Date,

    rejectionReason: String
  },
  { timestamps: true }
);

export default mongoose.model(
  "KycDocument",
  kycDocumentSchema
);