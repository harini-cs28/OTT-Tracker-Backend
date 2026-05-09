const express = require("express");
const router = express.Router();

const {
  addShow,
  getShows,
  updateStatus,
  updateEpisode,
  deleteShow
} = require("../controllers/showController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

// Admin only - Add show
router.post("/", authMiddleware, adminMiddleware, addShow);

// Logged-in users - Get shows
router.get("/", authMiddleware, getShows);

// Users update watch status
router.put("/:id", authMiddleware, updateStatus);

// Users update episode progress
router.put("/episode/:id", authMiddleware, updateEpisode);

// Admin only - Delete show
router.delete("/:id", authMiddleware, adminMiddleware, deleteShow);

module.exports = router;