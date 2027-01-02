import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true
    },

    jobRole: {
      type: String,
      required: true
    },

    description: String,

    requiredSkills: [String],

    eligibility: String,

    salary: String,

    applicationLink: String,

    lecturer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    targetCourses: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course"
    }],

    targetBatches: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch"
    }],

    lastDate: Date,

    isPublished: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

export default mongoose.model("Job", jobSchema);

