
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
require("dotenv").config();

const User = require("../models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function resetAdminPassword() {
  try {
    const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected!");

    rl.question("Enter your admin email: ", async (email) => {
      rl.question("Enter your new password: ", async (password) => {
        try {
          const admin = await User.findOne({
            email: email.trim().toLowerCase(),
            role: "admin"
          });

          if (!admin) {
            console.log("Admin account not found. Check the email.");
            return;
          }

          admin.password = await bcrypt.hash(password, 10);
          await admin.save();

          console.log("Admin password updated successfully!");
        } catch (error) {
          console.log("Error:", error.message);
        } finally {
          rl.close();
          await mongoose.disconnect();
        }
      });
    });
  } catch (error) {
    console.log("Database connection error:", error.message);
    rl.close();
  }
}

resetAdminPassword();
