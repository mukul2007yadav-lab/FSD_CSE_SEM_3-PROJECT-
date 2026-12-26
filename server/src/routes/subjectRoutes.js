const express = require("express");
const { body, param, validationResult } = require("express-validator");
const { protect } = require("../middleware/authMiddleware");
const {
  listSubjects, createSubject, updateSubject, deleteSubject
} = require("../controllers/subjectController");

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

const idRule = param("id").isMongoId().withMessage("Invalid subject ID.");
const nameRule = body("name").trim().isLength({ min: 2, max: 50 })
  .withMessage("Subject name must be between 2 and 50 characters.");

router.get("/", listSubjects);
router.post("/", nameRule, validate, createSubject);
router.patch(
  "/:id",
  [
    idRule,
    body("name").optional().trim().isLength({ min: 2, max: 50 })
      .withMessage("Subject name must be between 2 and 50 characters."),
    body("color").optional().matches(/^#[0-9A-Fa-f]{6}$/)
      .withMessage("Color must be a six-digit hex value."),
    body("description").optional().isLength({ max: 240 })
      .withMessage("Description cannot exceed 240 characters.")
  ],
  validate,
  updateSubject
);
router.delete("/:id", idRule, validate, deleteSubject);

module.exports = router;
