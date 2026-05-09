const User = require("../models/User");
const Movie = require("../models/Movie");
const Show = require("../models/Show");
const Subscription = require("../models/Subscription");

/* ================= GET ALL MOVIES (Admin) ================= */
const getAllMovies = async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.json(movies);
  } catch (err) {
    console.error("Admin getAllMovies error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= GET ALL SHOWS (Admin) ================= */
const getAllShows = async (req, res) => {
  try {
    const shows = await Show.find().sort({ updatedAt: -1 });
    res.json(shows);
  } catch (err) {
    console.error("Admin getAllShows error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= GET ALL USERS (Admin) ================= */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error("Admin getAllUsers error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= GET ALL SUBSCRIPTIONS (Admin) ================= */
const getAllSubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.find().sort({ renewalDate: 1 }).populate("user", "name email");
    res.json(subs);
  } catch (err) {
    console.error("Admin getAllSubscriptions error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= GET STATS (Admin Dashboard) ================= */
const getStats = async (req, res) => {
  try {
    const [totalMovies, totalShows, totalUsers, totalSubscriptions] = await Promise.all([
      Movie.countDocuments(),
      Show.countDocuments(),
      User.countDocuments(),
      Subscription.countDocuments(),
    ]);

    res.json({
      totalMovies,
      totalShows,
      totalUsers,
      totalSubscriptions,
    });
  } catch (err) {
    console.error("Admin getStats error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= DELETE USER (Admin) ================= */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user.id) {
      return res.status(400).json({ message: "You cannot delete yourself" });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Admin deleteUser error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getAllMovies,
  getAllShows,
  getAllUsers,
  getAllSubscriptions,
  getStats,
  deleteUser,
};

