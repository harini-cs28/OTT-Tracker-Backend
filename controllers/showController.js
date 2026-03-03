const Show = require("../models/Show");

/* ============= ADD SHOW ============= */
const addShow = async (req, res) => {
  try {
    const { title, platform, episode, image, status } = req.body;

    if (!title || !platform) {
      return res.status(400).json({ message: "Title and platform are required" });
    }

    const show = await Show.create({
      user: req.user.id,
      title,
      platform,
      image,
      episode: episode || "",
      status: status?.toLowerCase() || "planned",
      history: episode ? [{ episode }] : []        // FIXED
    });

    res.status(201).json(show);
  } catch (err) {
    console.error("Add show error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ============= GET SHOWS ============= */
const getShows = async (req, res) => {
  try {
    const shows = await Show.find({ user: req.user.id }).sort({ updatedAt: -1 });
    res.json(shows);
  } catch (err) {
    console.error("Get shows error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ============= UPDATE EPISODE ============= */
const updateEpisode = async (req, res) => {
  try {
    const { episode } = req.body;

    if (!episode) {
      return res.status(400).json({ message: "Episode is required" });
    }

    const show = await Show.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!show) {
      return res.status(404).json({ message: "Show not found" });
    }

    // Update episode & history
    show.episode = episode;               // FIXED
    show.status = "watching";             // Automatically move to watching
    show.history.push({ episode });       // FIXED

    await show.save();

    res.json(show);
  } catch (err) {
    console.error("Update episode error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ============= UPDATE STATUS ============= */
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["planned", "watching", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const show = await Show.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { status },
      { new: true }
    );

    if (!show) {
      return res.status(404).json({ message: "Show not found" });
    }

    res.json(show);
  } catch (err) {
    console.error("Status update error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ============= DELETE SHOW ============= */
const deleteShow = async (req, res) => {
  try {
    const show = await Show.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!show) {
      return res.status(404).json({ message: "Show not found" });
    }

    res.json({ message: "Show deleted successfully" });
  } catch (err) {
    console.error("Delete show error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  addShow,
  getShows,
  updateEpisode,
  updateStatus,
  deleteShow,
};
