const express = require("express");
const router = express.Router();

const {
  addMovie,
  getMovies,
  updateStatus,
  deleteMovie
} = require("../controllers/movieController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

// Admin only - Add movie
router.post("/", authMiddleware, adminMiddleware, addMovie);

// All logged-in users - Get movies
router.get("/", authMiddleware, getMovies);

// Users can update watch status
router.put("/:id", authMiddleware, updateStatus);

// Admin only - Delete movie
router.delete("/:id", authMiddleware, adminMiddleware, deleteMovie);

module.exports = router;