import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    batchName: {
      type: String,
      required: true
    },

    batchCode: {
      type: String,
      required: true
    },

    branch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },

    lecturers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],

    startDate: Date,

    endDate: Date,

    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

batchSchema.index(
  { branch: 1, batchCode: 1 },
  { unique: true }
);

export default mongoose.model("Batch", batchSchema);