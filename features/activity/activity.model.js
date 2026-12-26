const mongoose = require("mongoose");

// what changed in one update: the field, the old value and the new one
const changeSchema = new mongoose.Schema(
  {
    field: { type: String, required: true },
    from: { type: mongoose.Schema.Types.Mixed, default: null },
    to: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { _id: false }
);

// one row for every admin action, written by the server and never by hand
const activitySchema = new mongoose.Schema(
  {
    actor: {
      id: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
      name: { type: String, default: "" },
      email: { type: String, default: "" },
    },
    action: {
      type: String,
      enum: ["login", "create", "update", "delete", "status-change"],
      required: true,
    },
    entity: {
      type: String,
      enum: ["product", "order", "admin"],
      required: true,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
    label: { type: String, default: "" },
    changes: { type: [changeSchema], default: [] },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Activity = mongoose.model("ActivityLog", activitySchema);

module.exports = Activity;
