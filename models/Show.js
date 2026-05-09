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
    title: { type: String, required: true },
    platform: { type: String, required: true },
    image: String,

    genre: { type: String, default: "" },
    description: { type: String, default: "" },
    releaseYear: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Show", showSchema);
