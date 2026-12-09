const bcrypt = require("bcryptjs");
const express = require("express");
const crypto = require("crypto");

const User = require("../models/User");
const AuthorizedHost = require("../models/AuthorizedHost");
const HostOTP = require("../models/HostOTP");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

// Send OTP to an authorized host
router.post("/send-otp", async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .toLowerCase()
      .trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    // Check whether admin authorized this email
    const authorizedHost = await AuthorizedHost.findOne({
      email,
      status: "authorized"
    });

    if (!authorizedHost) {
      return res.status(403).json({
        message: "This email is not authorized for host registration."
      });
    }

    // Check whether this email already has an account
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "An account already exists with this email."
      });
    }

    // Generate a 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Store only the hashed OTP
    const otpHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    // Remove any previous OTP for this email
    await HostOTP.deleteMany({ email });

    // Save OTP with a 10-minute expiry
    await HostOTP.create({
      email,
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000)
    });

    try {
      await sendEmail(
        email,
        "Airbnb Clone - Host Registration OTP",
        `Your OTP is ${otp}. It is valid for 10 minutes. Do not share it with anyone.`
      );
    } catch (emailError) {
      await HostOTP.deleteMany({ email });
      throw emailError;
    }

    return res.json({
      message: "OTP sent successfully. Please check your email."
    });

  } catch (error) {
    console.error("Host OTP error:", error.message);

    return res.status(500).json({
      message: "Unable to send OTP. Please try again."
    });
  }
});


// Verify OTP and register a host
router.post("/register", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").toLowerCase().trim();
    const password = String(req.body.password || "");
    const otp = String(req.body.otp || "").trim();

    if (!name || !email || !password || !otp) {
      return res.status(400).json({
        message: "Please fill in all fields."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: "Enter a valid 6-digit OTP."
      });
    }

    const authorizedHost = await AuthorizedHost.findOne({
      email,
      status: "authorized"
    });

    if (!authorizedHost) {
      return res.status(403).json({
        message: "This email is not authorized for host registration."
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "An account already exists with this email."
      });
    }

    const otpRecord = await HostOTP.findOne({ email });

    if (!otpRecord || otpRecord.expiresAt <= new Date()) {
      return res.status(400).json({
        message: "OTP is invalid or expired. Please request a new OTP."
      });
    }

    if (otpRecord.attempts >= 5) {
      await HostOTP.deleteMany({ email });

      return res.status(429).json({
        message: "Too many incorrect attempts. Please request a new OTP."
      });
    }

    const submittedHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    const submittedBuffer = Buffer.from(submittedHash, "hex");
    const storedBuffer = Buffer.from(otpRecord.otpHash, "hex");

    const otpMatches =
      submittedBuffer.length === storedBuffer.length &&
      crypto.timingSafeEqual(submittedBuffer, storedBuffer);

    if (!otpMatches) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        message: "Incorrect OTP. Please try again."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const host = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "host",
      emailVerified: true
    });

    authorizedHost.status = "claimed";
    authorizedHost.claimedBy = host._id;
    authorizedHost.claimedAt = new Date();

    await authorizedHost.save();
    await HostOTP.deleteMany({ email });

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
