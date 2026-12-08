
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

const app = express();

// CONNECT DATABASE
connectDB();

// GLOBAL MIDDLEWARE
app.use(requestLogger);
app.use(express.json());
app.use(cors());

// API ROUTES
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// HOME ROUTE
app.get("/", (req, res) => {
  res.send("SwiftParcel API is running");
});

// 404 HANDLER
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {
  console.error(err.message);

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "Duplicate value already exists"
    });
  }

  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: Object.values(err.errors).map(e => e.message)
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid ID"
    });
  }

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
