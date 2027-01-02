import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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

    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true
    },

    attendanceDate: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ["present", "absent", "late"],
      default: "present"
    },

    scannedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    scannedAt: {
      type: Date,
      default: Date.now
    },

    qrTokenId: String
  },
  { timestamps: true }
);

attendanceSchema.index(
  { student: 1, batch: 1, attendanceDate: 1 },
  { unique: true }
);

export default mongoose.model("Attendance", attendanceSchema);
