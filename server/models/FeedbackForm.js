import mongoose from "mongoose";

const feedbackFormSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: String,

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    targetBatches: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch"
    }],

    questions: [{
      question: {
        type: String,
        required: true
      },

      questionType: {
        type: String,
        enum: [
          "text",
          "rating",
          "multiple_choice"
        ],
        default: "text"
      },

      options: [String]
    }],

    isAnonymous: {
      type: Boolean,
      default: false
    },

    startDate: Date,

    endDate: Date,

    isPublished: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model(
  "FeedbackForm",
  feedbackFormSchema
);

