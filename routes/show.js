const express = require("express");
const router = express.Router();

const {addShow,getShows,updateStatus, updateEpisode,deleteShow,} = require("../controllers/showController");

const authMiddleware = require("../middlewares/authMiddleware");

router.post("/", authMiddleware, addShow);
router.get("/", authMiddleware, getShows);
router.put("/:id", authMiddleware, updateStatus);
router.put("/episode/:id", authMiddleware, updateEpisode);
router.delete("/:id", authMiddleware, deleteShow);

module.exports = router;
