const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  name: {
    type: String,
    required: [true, "Subject name is required"],
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  color: {
    type: String,
    default: "#64748b",
    match: /^#[0-9A-Fa-f]{6}$/
  },
  description: {
    type: String,
    trim: true,
    maxlength: 240,
    default: ""
  }
}, { timestamps: true });

subjectSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Subject", subjectSchema);
