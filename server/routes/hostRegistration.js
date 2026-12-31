
const bcrypt = require("bcryptjs");
const express = require("express");

const User = require("../models/User");
const AuthorizedHost = require("../models/AuthorizedHost");

const router = express.Router();

// Register a host using an admin-authorized email
router.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill in all fields."
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    // Check whether Admin authorized this email
    const authorizedHost = await AuthorizedHost.findOne({
      email,
      status: "authorized"
    });

    if (!authorizedHost) {
      return res.status(403).json({
        message: "This email is not authorized for host registration."
      });
    }

    // Prevent duplicate accounts
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "An account already exists with this email."
      });
    }

    // Securely hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create host account
    const host = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "host",
      emailVerified: true
    });

    // Mark the authorized email as claimed
    authorizedHost.status = "claimed";
    authorizedHost.claimedBy = host._id;
    authorizedHost.claimedAt = new Date();

    await authorizedHost.save();

    return res.status(201).json({
      message: "Host account created successfully. You can now log in.",
      user: {
        id: host._id,
        name: host.name,
        email: host.email,
        role: host.role
      }
    });

  } catch (error) {
    console.error("Host registration error:", error.message);

    return res.status(500).json({
      message: "Host registration failed. Please try again."
    });
  }
});

module.exports = router;
