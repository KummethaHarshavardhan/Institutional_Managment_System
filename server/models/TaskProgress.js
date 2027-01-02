import mongoose from "mongoose";

const taskProgressSchema = new mongoose.Schema(
  {
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    status: {
      type: String,
      enum: ["pending", "submitted", "completed", "overdue"],
      default: "pending"
    },

    submissionText: String,

    submittedAt: Date,

    feedback: String,

    marks: Number
  },
  { timestamps: true }
);

taskProgressSchema.index(
  { task: 1, student: 1 },
  { unique: true }
);

export default mongoose.model(
  "TaskProgress",
  taskProgressSchema
);