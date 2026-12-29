import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    topic: String,

    lecturer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course"
    },

    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch"
    },

    selectedStudents: [{
      student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },

      status: {
        type: String,
        enum: [
          "scheduled",
          "completed",
          "absent",
          "rescheduled"
        ],
        default: "scheduled"
      },

      marks: Number,

      feedback: String
    }],

    scheduledAt: {
      type: Date,
      required: true
    },

    duration: {
      type: Number,
      default: 30
    },

    meetLink: String,

    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled"],
      default: "scheduled"
    }
  },
  { timestamps: true }
);

export default mongoose.model(
  "MockInterview",
  interviewSchema
);