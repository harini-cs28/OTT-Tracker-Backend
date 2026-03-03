const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const movieRoutes = require("./routes/movie");
const showsRoutes = require("./routes/show");
const subscriptionRoutes = require("./routes/subscription");

dotenv.config();
connectDB();
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/shows", showsRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.get("/", (req, res) => {
  res.send("OTT Tracker API running");
});
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);
  res.status(500).json({ error: "Internal Server Error" });
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
