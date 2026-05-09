const User = require("../models/User");

const adminMiddleware = async (req, res, next) => {
  try {
    // user id comes from auth middleware
    const userId = req.user.id;

    const user = await User.findById(userId);

    // check if user exists and is admin
    if (!user || user.role !== "admin") {
      return res.status(403).json({
        message: "Access denied. Admin only."
      });
    }

    next(); // allow request if admin
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error"
    });
  }
};

module.exports = adminMiddleware;