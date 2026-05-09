const mongoose = require("mongoose");

const userProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    contentId: {
      type: String,
      required: true,
      index: true,
    },

    contentType: {
      type: String,
      enum: ["movie", "show"],
      required: true,
      index: true,
    },

    status: {
      type: String,
      enum: ["planned", "watching", "completed"],
      required: true,
      default: "planned",
    },

    season: {
      type: Number,
      default: undefined,
    },

    episode: {
      type: Number,
      default: undefined,
    },
  },
  { timestamps: true }
);

// Ensure one progress doc per user/contentType/contentId
userProgressSchema.index({ userId: 1, contentId: 1, contentType: 1 }, { unique: true });

module.exports = mongoose.model("UserProgress", userProgressSchema);

