import mongoose from "mongoose";

const feedbackResponseSchema = new mongoose.Schema(
  {
    feedbackForm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FeedbackForm",
      required: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    answers: [{
      questionId: mongoose.Schema.Types.ObjectId,

      answer: mongoose.Schema.Types.Mixed
    }],

    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export default mongoose.model(
  "FeedbackResponse",
  feedbackResponseSchema
);