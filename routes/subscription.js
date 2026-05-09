const express = require("express");
const router = express.Router();

const {
  addSubscription,
  getSubscriptions,
  updateSubscriptionStatus,
  updateSubscriptionDetails,
  deleteSubscription
} = require("../controllers/subscriptionController");

const authMiddleware = require("../middlewares/authMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

// User adds subscription
router.post("/", authMiddleware, addSubscription);

// Logged-in users get their subscriptions
router.get("/", authMiddleware, getSubscriptions);

// Update subscription status (active / expired)
router.put("/status/:id", authMiddleware, updateSubscriptionStatus);

// Update subscription details
router.put("/:id", authMiddleware, updateSubscriptionDetails);

// Delete subscription (user or admin)
router.delete("/:id", authMiddleware, deleteSubscription);

module.exports = router;