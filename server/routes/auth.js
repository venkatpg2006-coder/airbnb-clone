const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const AuthorizedHost = require("../models/AuthorizedHost");

const router = express.Router();

// CUSTOMER AND HOST REGISTRATION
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

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters."
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "This email already has an account. Please log in."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Create account initially as guest.
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "guest"
    });

    // Check whether Admin authorized this email.
    const authorization = await AuthorizedHost.findOneAndUpdate(
      {
        email,
        status: "authorized"
      },
      {
        $set: {
          status: "claimed",
          claimedBy: user._id,
          claimedAt: new Date()
        }
      },
      {
        new: true
      }
    );

    // Convert authorized account into host.
    if (authorization) {
      user.role = "host";
      await user.save();
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      message: "Registration successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    return res.status(500).json({
      message: "Registration failed."
    });
  }
});


// CUSTOMER, HOST AND ADMIN LOGIN
router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password."
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    // Promote an existing guest if Admin authorized their email.
    if (user.role === "guest") {
      const authorization = await AuthorizedHost.findOneAndUpdate(
        {
          email,
          status: "authorized"
        },
        {
          $set: {
            status: "claimed",
            claimedBy: user._id,
            claimedAt: new Date()
          }
        },
        {
          new: true
        }
      );

      if (authorization) {
        user.role = "host";
        await user.save();
      }
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Login failed."
    });
  }
});

module.exports = router;