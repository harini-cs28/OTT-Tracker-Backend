const Movie = require("../models/Movie");

/* ================= ADD MOVIE ================= */
const addMovie = async (req, res) => {
  try {
    const { title, platform, image, status } = req.body;

    if (!title || !platform) {
      return res.status(400).json({ message: "Title and platform are required" });
    }

    const movie = await Movie.create({
      user: req.user.id,
      title,
      platform,
      image,
      status: status?.toLowerCase() || "planned"
    });

    res.status(201).json(movie);
  } catch (err) {
    console.error("Add movie error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= GET MOVIES ================= */
const getMovies = async (req, res) => {
  try {
    const movies = await Movie.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(movies);
  } catch (err) {
    console.error("Get movies error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= UPDATE MOVIE STATUS ================= */
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["planned", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const movie = await Movie.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { status },
      { new: true }
    );

    if (!movie) {
      return res.status(404).json({ message: "Movie not found" });
    }

    res.json(movie);
  } catch (err) {
    console.error("Update status error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= DELETE MOVIE ================= */
const deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!movie) {
      return res.status(404).json({ message: "Movie not found" });
    }

    res.json({ message: "Movie deleted successfully" });
  } catch (err) {
    console.error("Delete movie error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { addMovie,getMovies,updateStatus,deleteMovie};
