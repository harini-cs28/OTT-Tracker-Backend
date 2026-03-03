const express = require("express");
const router = express.Router();

const {addSubscription,getSubscriptions,updateSubscriptionStatus,updateSubscriptionDetails,deleteSubscription} = require("../controllers/subscriptionController");

const authMiddleware = require("../middlewares/authMiddleware");

router.post("/", authMiddleware, addSubscription);
router.get("/", authMiddleware, getSubscriptions);
router.put("/status/:id", authMiddleware, updateSubscriptionStatus);
router.put("/:id", authMiddleware, updateSubscriptionDetails);
router.delete("/:id", authMiddleware, deleteSubscription);

module.exports = router;
