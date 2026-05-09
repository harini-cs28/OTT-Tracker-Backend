const UserProgress = require("../models/UserProgress");

const updateProgress = async (req, res) => {
  try {
    const { contentType, status, season, episode } = req.body;

    // contentType is required by requirement
    if (!contentType) {
      return res.status(400).json({ message: "contentType is required" });
    }

    if (!req.params.contentId) {
      return res.status(400).json({ message: "contentId is required" });
    }

    const updatedDoc = await UserProgress.findOneAndUpdate(
      {
        userId: req.user.id,
        contentId: req.params.contentId,
        contentType,
      },
      {
        $set: {
          status,
          // Only set season/episode if provided (keeps existing values otherwise)
          ...(typeof season !== "undefined" ? { season } : {}),
          ...(typeof episode !== "undefined" ? { episode } : {}),
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        // Ensure created doc has required fields
        setDefaultsOnInsert: true,
      }
    );

    res.json(updatedDoc);
  } catch (err) {
    console.error("updateProgress error:", err.message);
    if (err?.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: "Server error" });
  }
};

const getUserProgress = async (req, res) => {
  try {
    const progress = await UserProgress.find({ userId: req.user.id })
      .sort({ updatedAt: -1 })
      .exec();

    res.json(progress);
  } catch (err) {
    console.error("getUserProgress error:", err.message);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  updateProgress,
  getUserProgress,
};

