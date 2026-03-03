const mongoose = require("mongoose");

const historySchema = new mongoose.Schema({
  episode: String,
  date: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

const showSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    platform: { type: String, required: true },
    image: String,
    episode: String,
    status: {
      type: String,
      enum: ["planned", "watching", "completed"],
      default: "planned",
    },
    history: [historySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Show", showSchema);
