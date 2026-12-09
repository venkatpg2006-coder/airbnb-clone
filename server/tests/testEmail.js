
require("dotenv").config();

const sendEmail = require("../utils/sendEmail");

const test = async () => {
  try {
    await sendEmail(
      process.env.EMAIL_USER,
      "Airbnb Clone Email Test",
      "Success! Your Airbnb Clone website can now send emails."
    );

    console.log("Email test completed successfully.");
  } catch (error) {
    console.log("Email test failed.");
  }

  process.exit();
};

test();
