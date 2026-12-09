
const express = require("express");
const mongoose = require("mongoose");

const AuthorizedHost = require("../models/AuthorizedHost");
const User = require("../models/User");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

// All routes below require Admin login.
router.use(authMiddleware, adminMiddleware);

// GET: View authorized host email addresses
router.get("/host-emails", async (req, res) => {
  try {
    const hosts = await AuthorizedHost.find()
      .populate("addedBy", "name email")
      .sort({ createdAt: -1 });

    res.json(hosts);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch authorized host emails."
    });
  }
});

// POST: Add an authorized host email
router.post("/host-emails", async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "This email already has an account."
      });
    }

    const existingRecord = await AuthorizedHost.findOne({
      email: cleanEmail
    });

    if (existingRecord) {
      if (existingRecord.status !== "revoked") {
        return res.status(409).json({
          message: "This email is already authorized or has been claimed."
        });
      }

      existingRecord.status = "authorized";
      existingRecord.addedBy = req.user._id;
      existingRecord.claimedBy = null;
      existingRecord.claimedAt = null;

      await existingRecord.save();

      return res.json({
        message: "Host email authorization restored.",
        host: existingRecord
      });
    }

    const host = await AuthorizedHost.create({
      email: cleanEmail,
      addedBy: req.user._id
    });

    res.status(201).json({
      message: "Host email authorized successfully.",
      host
    });

  } catch (error) {
    console.log("Add host email error:", error.message);

    res.status(500).json({
      message: "Unable to authorize this host email."
    });
  }
});

// DELETE: Revoke an unused host email authorization
router.delete("/host-emails/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid host email ID."
      });
    }

    const host = await AuthorizedHost.findById(req.params.id);

    if (!host) {
      return res.status(404).json({
        message: "Authorized host email not found."
      });
    }

    if (host.status === "claimed") {
      return res.status(400).json({
        message: "This email has already been used to create a host account."
      });
    }

    host.status = "revoked";
    await host.save();

    res.json({
      message: "Host email authorization revoked successfully."
    });

  } catch (error) {
    console.log("Revoke host email error:", error.message);

    res.status(500).json({
      message: "Unable to revoke host email authorization."
    });
  }
});

module.exports = router;
