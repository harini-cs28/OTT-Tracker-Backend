const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

// Controllers are expected to be provided by `controllers/adminAnalyticsController.js`.
// If the file is missing, fail fast with a clear error.
let analyticsController;
try {
  analyticsController = require("../controllers/adminAnalyticsController");
  
  // FIXED: Verify all required functions exist
  const requiredFunctions = [
    'getAnalytics',
    'getActivity', 
    'getTrending',
    'getPlatforms',
    'getGenres',
    'getUserActivityTrends'
  ];
  
  const missingFunctions = requiredFunctions.filter(fn => typeof analyticsController[fn] !== 'function');
  
  if (missingFunctions.length > 0) {
    throw new Error(`Missing controller functions: ${missingFunctions.join(', ')}`);
  }
} catch (err) {
  throw new Error(
    `Missing controller or functions: controllers/adminAnalyticsController.js. ${err.message}`
  );
}

const {
  getAnalytics,
  getActivity,
  getTrending,
  getPlatforms,
  getGenres,
  getUserActivityTrends,
} = analyticsController;

const router = express.Router();

// All endpoints: authenticated + admin only
router.get("/analytics", authMiddleware, adminMiddleware, getAnalytics);
router.get("/activity", authMiddleware, adminMiddleware, getActivity);
router.get("/trending", authMiddleware, adminMiddleware, getTrending);
router.get("/platforms", authMiddleware, adminMiddleware, getPlatforms);
router.get("/genres", authMiddleware, adminMiddleware, getGenres);
router.get("/user-activity-trends", authMiddleware, adminMiddleware, getUserActivityTrends);

module.exports = router;