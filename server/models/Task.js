import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: String,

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

    assignedStudents: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],

    dueDate: Date,

    status: {
      type: String,
      enum: ["pending", "completed", "overdue"],
      default: "pending"
    }
  },
  { timestamps: true }
);

export default mongoose.model("Task", taskSchema);