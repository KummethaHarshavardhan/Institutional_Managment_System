import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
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

    weekNumber: Number,

    questions: [{
      question: String,
      marks: Number
    }],

    attachments: [{
      fileName: String,
      fileUrl: String
    }],

    totalMarks: {
      type: Number,
      default: 100
    },

    dueDate: {
      type: Date,
      required: true
    },

    isPublished: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Assignment", assignmentSchema);