const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    default: null
  },
  title: {
    type: String,
    required: [true, "Task title is required"],
    trim: true,
    minlength: 2,
    maxlength: 120
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: ""
  },
  dueDate: {
    type: Date,
    default: null
  },
  priority: {
    type: String,
    enum: ["low", "medium", "high"],
    default: "medium"
  },
  status: {
    type: String,
    enum: ["pending", "in-progress", "completed"],
    default: "pending"
  }
}, { timestamps: true });

taskSchema.index({ user: 1, status: 1, dueDate: 1 });

module.exports = mongoose.model("Task", taskSchema);
