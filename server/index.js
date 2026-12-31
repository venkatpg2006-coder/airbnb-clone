
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dns = require("dns");

// Fix Node.js DNS resolution
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const authRoutes = require("./routes/auth");
const listingRoutes = require("./routes/listings");
const bookingRoutes = require("./routes/bookings");
const reviewRoutes = require("./routes/reviews");
const adminRoutes = require("./routes/admin");
const hostRegistrationRoutes = require("./routes/hostRegistration");
const messageRoutes = require("./routes/messages");

const app = express();

app.use(cors());
app.use(express.json());

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/host-registration", hostRegistrationRoutes);
app.use("/api/messages", messageRoutes);

// Test API route
app.get("/", (req, res) => {
  res.send("API running");
});

// Connect MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server on port " + (process.env.PORT || 5000));
    });
  })
  .catch((err) => {
    console.log("MongoDB connection error:", err.message);
  });
