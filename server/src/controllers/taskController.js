const Task = require("../models/Task");
const Subject = require("../models/Subject");

async function listTasks(req, res, next) {
  try {
    const filter = { user: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.subject) filter.subject = req.query.subject;

    const tasks = await Task.find(filter)
      .populate("subject", "name color")
      .sort({ dueDate: 1, createdAt: -1 });

    res.json({ success: true, count: tasks.length, tasks });
  } catch (error) {
    next(error);
  }
}

async function createTask(req, res, next) {
  try {
    const { subject, title, description, dueDate, priority } = req.body;

    if (subject) {
      const ownedSubject = await Subject.findOne({ _id: subject, user: req.user._id });
      if (!ownedSubject) {
        return res.status(400).json({ success: false, message: "Selected subject does not exist." });
      }
    }

    const task = await Task.create({
      user: req.user._id,
      subject: subject || null,
      title,
      description: description || "",
      dueDate: dueDate || null,
      priority: priority || "medium"
    });

    await task.populate("subject", "name color");
    res.status(201).json({ success: true, task });
  } catch (error) {
    next(error);
  }
}

async function updateTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    if (req.body.subject !== undefined && req.body.subject !== null && req.body.subject !== "") {
      const ownedSubject = await Subject.findOne({
        _id: req.body.subject,
        user: req.user._id
      });
      if (!ownedSubject) {
        return res.status(400).json({ success: false, message: "Selected subject does not exist." });
      }
      task.subject = ownedSubject._id;
    } else if (req.body.subject !== undefined) {
      task.subject = null;
    }

    ["title", "description", "dueDate", "priority", "status"].forEach((field) => {
      if (req.body[field] !== undefined) task[field] = req.body[field] || (field === "dueDate" ? null : req.body[field]);
    });

    await task.save();
    await task.populate("subject", "name color");
    res.json({ success: true, task });
  } catch (error) {
    next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    res.json({ success: true, message: "Task deleted successfully." });
  } catch (error) {
    next(error);
  }
}

async function getDashboardSummary(req, res, next) {
  try {
    const now = new Date();
    const [total, completed, pending, inProgress, overdue] = await Promise.all([
      Task.countDocuments({ user: req.user._id }),
      Task.countDocuments({ user: req.user._id, status: "completed" }),
      Task.countDocuments({ user: req.user._id, status: "pending" }),
      Task.countDocuments({ user: req.user._id, status: "in-progress" }),
      Task.countDocuments({
        user: req.user._id,
        status: { $ne: "completed" },
        dueDate: { $lt: now, $ne: null }
      })
    ]);

    res.json({
      success: true,
      summary: { total, completed, pending, inProgress, overdue }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listTasks, createTask, updateTask, deleteTask, getDashboardSummary
};
