import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    courseName: {
      type: String,
      required: true
    },

    courseCode: {
      type: String,
      required: true
    },

    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true
    },

    description: String,

    duration: String,

    isActive: {
      type: Boolean,
      default: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

courseSchema.index(
  { branch: 1, courseCode: 1 },
  { unique: true }
);

export default mongoose.model("Course", courseSchema);