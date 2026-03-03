const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    platform: {
      type: String,
      required: true,
    },

    image: String,

    status: {
      type: String,
      enum: ["planned", "completed"],
      default: "planned",  
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);
