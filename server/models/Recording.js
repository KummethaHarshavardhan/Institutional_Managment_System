import mongoose from "mongoose";

const recordingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: String,

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },

    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true
    },

    lecturer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    videoUrl: {
      type: String,
      required: true
    },

    storageKey: String,

    duration: Number,

    uploadedAt: {
      type: Date,
      default: Date.now
    },

    isPublished: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Recording", recordingSchema);