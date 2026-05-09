const express = require("express");
const router = express.Router();

const {
  getAllMovies,
  getAllShows,
  getAllUsers,
  getAllSubscriptions,
  getStats,
  deleteUser,
} = require("../controllers/adminController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

/* ================= ADMIN ROUTES ================= */

// Stats for admin dashboard
router.get("/stats", authMiddleware, adminMiddleware, getStats);

// All movies (admin view)
router.get("/movies", authMiddleware, adminMiddleware, getAllMovies);

// All shows (admin view)
router.get("/shows", authMiddleware, adminMiddleware, getAllShows);

// All users
router.get("/users", authMiddleware, adminMiddleware, getAllUsers);

// All subscriptions
router.get("/subscriptions", authMiddleware, adminMiddleware, getAllSubscriptions);

// Delete user
router.delete("/users/:id", authMiddleware, adminMiddleware, deleteUser);

module.exports = router;

