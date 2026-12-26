const express = require("express");
const { body, validationResult } = require("express-validator");
const { register, login, getMe } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const authRateLimit = require("../middleware/authRateLimit");

const router = express.Router();

function validateRequest(req, res, next) {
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

const emailRule = body("email")
  .trim()
  .isEmail()
  .withMessage("Enter a valid email address.")
  .normalizeEmail();

router.post(
  "/register",
  authRateLimit,
  [
    body("name").trim().isLength({ min: 2, max: 60 })
      .withMessage("Name must be between 2 and 60 characters."),
    emailRule,
    body("password").isLength({ min: 8, max: 72 })
      .withMessage("Password must be between 8 and 72 characters.")
  ],
  validateRequest,
  register
);

router.post(
  "/login",
  authRateLimit,
  [
    emailRule,
    body("password").notEmpty().withMessage("Password is required.")
  ],
  validateRequest,
  login
);

router.get("/me", protect, getMe);

module.exports = router;
