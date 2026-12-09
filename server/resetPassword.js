
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("./models/User");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function resetPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    rl.question("Enter your updated email: ", async (email) => {
      rl.question("Enter your new password: ", async (password) => {
        try {
          const user = await User.findOne({
            email: email.trim().toLowerCase()
          });

          if (!user) {
            console.log("User not found. Check your email.");
            return;
          }

          user.password = await bcrypt.hash(password, 10);
          await user.save();

          console.log("Password updated successfully!");
        } catch (error) {
          console.log("Error:", error.message);
        } finally {
          rl.close();
          await mongoose.disconnect();
        }
      });
    });
  } catch (error) {
    console.log("Connection error:", error.message);
    rl.close();
  }
}

resetPassword();
