
require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const promoteAdmin = async () => {
  try {
    if (!process.env.MONGO_URI || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
      throw new Error("Missing required environment variables.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    const email = process.env.ADMIN_EMAIL.toLowerCase().trim();

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("No account found with this email address.");
    }

    const passwordMatches = await bcrypt.compare(
      process.env.ADMIN_PASSWORD,
      user.password
    );

    if (!passwordMatches) {
      throw new Error("Password does not match the existing account.");
    }

    user.role = "admin";
    user.emailVerified = true;

    await user.save();

    console.log("Existing account successfully promoted to Admin.");
    console.log("Email:", user.email);
    console.log("Role:", user.role);

  } catch (error) {
    console.error("Admin setup failed:", error.message);
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

promoteAdmin();
