import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },

    title: {
      type: String,
      required: true
    },

    message: {
      type: String,
      required: true
    },

    type: {
      type: String,
      enum: [
        "assignment",
        "recording",
        "task",
        "job",
        "mock_interview",
        "attendance",
        "feedback",
        "kyc",
        "announcement",
        "general"
      ],
      default: "general"
    },

    relatedId: mongoose.Schema.Types.ObjectId,

    relatedModel: String,

    isRead: {
      type: Boolean,
      default: false
    },

    readAt: Date,

    link: String
  },
  { timestamps: true }
);

notificationSchema.index({
  recipient: 1,
  isRead: 1,
  createdAt: -1
});

export default mongoose.model(
  "Notification",
  notificationSchema
);