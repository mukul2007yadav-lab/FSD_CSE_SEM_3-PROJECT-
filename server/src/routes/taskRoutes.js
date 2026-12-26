const express = require("express");
const { body, param, query, validationResult } = require("express-validator");
const { protect } = require("../middleware/authMiddleware");
const {
  listTasks, createTask, updateTask, deleteTask, getDashboardSummary
} = require("../controllers/taskController");

const router = express.Router();
router.use(protect);

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map(({ path, msg }) => ({ field: path, message: msg }))
    });
  }
  next();
}

const idRule = param("id").isMongoId().withMessage("Invalid task ID.");
const priorityRule = body("priority").optional()
  .isIn(["low", "medium", "high"]).withMessage("Priority must be low, medium, or high.");
const statusRule = body("status").optional()
  .isIn(["pending", "in-progress", "completed"])
  .withMessage("Status must be pending, in-progress, or completed.");

router.get(
  "/",
  [
    query("status").optional().isIn(["pending", "in-progress", "completed"])
      .withMessage("Invalid status filter."),
    query("priority").optional().isIn(["low", "medium", "high"])
      .withMessage("Invalid priority filter."),
    query("subject").optional().isMongoId().withMessage("Invalid subject filter.")
  ],
  validate,
  listTasks
);
router.get("/summary", getDashboardSummary);
router.post(
  "/",
  [
    body("title").trim().isLength({ min: 2, max: 120 })
      .withMessage("Task title must be between 2 and 120 characters."),
    body("description").optional().isLength({ max: 1000 })
      .withMessage("Description cannot exceed 1000 characters."),
    body("subject").optional({ values: "falsy" }).isMongoId()
      .withMessage("Invalid subject ID."),
    body("dueDate").optional({ values: "falsy" }).isISO8601()
      .withMessage("Due date must be a valid date."),
    priorityRule
  ],
  validate,
  createTask
);
router.patch(
  "/:id",
  [
    idRule,
    body("title").optional().trim().isLength({ min: 2, max: 120 })
      .withMessage("Task title must be between 2 and 120 characters."),
    body("description").optional().isLength({ max: 1000 })
      .withMessage("Description cannot exceed 1000 characters."),
    body("subject").optional({ nullable: true, checkFalsy: true }).isMongoId()
      .withMessage("Invalid subject ID."),
    body("dueDate").optional({ nullable: true, checkFalsy: true }).isISO8601()
      .withMessage("Due date must be a valid date."),
    priorityRule,
    statusRule
  ],
  validate,
  updateTask
);
router.delete("/:id", idRule, validate, deleteTask);

module.exports = router;
