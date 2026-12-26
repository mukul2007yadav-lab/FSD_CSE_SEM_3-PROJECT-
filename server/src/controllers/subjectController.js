const Subject = require("../models/Subject");

async function listSubjects(req, res, next) {
  try {
    const subjects = await Subject.find({ user: req.user._id }).sort({ name: 1 });
    res.json({ success: true, count: subjects.length, subjects });
  } catch (error) {
    next(error);
  }
}

async function createSubject(req, res, next) {
  try {
    const subject = await Subject.create({
      user: req.user._id,
      name: req.body.name,
      color: req.body.color || "#64748b",
      description: req.body.description || ""
    });
    res.status(201).json({ success: true, subject });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "You already have a subject with this name." });
    }
    next(error);
  }
}

async function updateSubject(req, res, next) {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found." });
    }

    if (req.body.name !== undefined) subject.name = req.body.name;
    if (req.body.color !== undefined) subject.color = req.body.color;
    if (req.body.description !== undefined) subject.description = req.body.description;

    await subject.save();
    res.json({ success: true, subject });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "You already have a subject with this name." });
    }
    next(error);
  }
}

async function deleteSubject(req, res, next) {
  try {
    const subject = await Subject.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found." });
    }

    // Tasks remain intact; their optional subject reference is cleared.
    const Task = require("../models/Task");
    await Task.updateMany(
      { user: req.user._id, subject: subject._id },
      { $set: { subject: null } }
    );

    res.json({ success: true, message: "Subject deleted successfully." });
  } catch (error) {
    next(error);
  }
}

module.exports = { listSubjects, createSubject, updateSubject, deleteSubject };
