const Subscription = require("../models/Subscription");

/* ================= ADD SUBSCRIPTION ================= */
const addSubscription = async (req, res) => {
  try {
    const { platform, amount, renewalDate, status, notes } = req.body;

    if (!platform || !amount || !renewalDate) {
      return res
        .status(400)
        .json({ message: "Platform, amount, and renewal date are required" });
    }

    const subscription = await Subscription.create({
      user: req.user.id,
      platform,
      amount,
      renewalDate,
      status: status || "active",
      notes: notes || "",
    });

    res.status(201).json(subscription);
  } catch (err) {
    console.error("Add Subscription Error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= GET SUBSCRIPTIONS ================= */
const getSubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.find({ user: req.user.id }).sort({
      renewalDate: 1,
    });

    res.json(subs);
  } catch (err) {
    console.error("Get Subscriptions Error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= UPDATE STATUS ONLY ================= */
const updateSubscriptionStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required" });
    }

    const sub = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!sub) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    sub.status = status;
    await sub.save();

    res.json(sub);
  } catch (err) {
    console.error("Update Status Error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= UPDATE FULL DETAILS ================= */
const updateSubscriptionDetails = async (req, res) => {
  try {
    const { platform, amount, renewalDate, notes } = req.body;

    const sub = await Subscription.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!sub) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    if (platform) sub.platform = platform;
    if (amount) sub.amount = amount;
    if (renewalDate) sub.renewalDate = renewalDate;
    if (notes !== undefined) sub.notes = notes;

    await sub.save();

    res.json(sub);
  } catch (err) {
    console.error("Update Subscription Error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

/* ================= DELETE SUBSCRIPTION ================= */
const deleteSubscription = async (req, res) => {
  try {
    const sub = await Subscription.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!sub) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    res.json({ message: "Subscription deleted successfully" });
  } catch (err) {
    console.error("Delete Subscription Error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {addSubscription,getSubscriptions,updateSubscriptionStatus,updateSubscriptionDetails,deleteSubscription};
