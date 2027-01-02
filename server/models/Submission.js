import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    answerText: String,

    files: [{
      fileName: String,
      fileUrl: String
    }],

    submittedAt: Date,

    status: {
      type: String,
      enum: [
        "pending",
        "submitted",
        "evaluated",
        "late"
      ],
      default: "pending"
    },

    marks: Number,

    feedback: String,

    evaluatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    evaluatedAt: Date
  },
  { timestamps: true }
);

submissionSchema.index(
  { assignment: 1, student: 1 },
  { unique: true }
);

export default mongoose.model("Submission", submissionSchema);

