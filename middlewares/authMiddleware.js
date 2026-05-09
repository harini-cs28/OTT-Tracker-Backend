const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
  try {
    console.log("HEADERS RECEIVED:", req.headers);
    let token = req.headers.authorization || req.headers["x-auth-token"];

    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    // Handle "Bearer <token>" format
    if (token.startsWith("Bearer ")) {
      token = token.slice(7);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    next();
  } catch (err) {
    console.error("AUTH ERROR:", err.message);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

module.exports = auth;
