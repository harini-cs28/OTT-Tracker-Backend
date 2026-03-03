const express = require("express");
const router = express.Router();

const {addMovie,getMovies,updateStatus,deleteMovie} = require("../controllers/movieController");
const authMiddleware = require("../middlewares/authMiddleware");

router.post("/", authMiddleware, addMovie);
router.get("/", authMiddleware, getMovies);
router.put("/:id", authMiddleware, updateStatus);
router.delete("/:id", authMiddleware, deleteMovie);

module.exports = router;
