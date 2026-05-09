const express = require("express");

const authMiddleware = require("../middlewares/authMiddleware");
const {
  updateProgress,
  getUserProgress,
} = require("../controllers/progressController");

const router = express.Router();

// Logged-in users only
router.get("/", authMiddleware, getUserProgress);

// Logged-in users only
router.put("/:contentId", authMiddleware, updateProgress);

module.exports = router;

