const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    platform: {
      type: String,
      required: true,
    },

    image: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);
