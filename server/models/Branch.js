import mongoose from "mongoose";

const branchSchema = new mongoose.Schema(
  {
    branchName: {
      type: String,
      required: true,
      trim: true
    },

    branchCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true
    },

    address: String,

    city: String,

    state: String,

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

export default mongoose.model("Branch", branchSchema);