import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    action: {
      type: String,
      required: true
    },

    entityType: {
      type: String,
      required: true
    },

    entityId: mongoose.Schema.Types.ObjectId,

    details: mongoose.Schema.Types.Mixed,

    ipAddress: String
  },
  { timestamps: true }
);

export default mongoose.model("AuditLog", auditLogSchema);