
const express = require("express");
const Booking = require("../models/Booking");
const Listing = require("../models/Listing");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET UNAVAILABLE DATES FOR A LISTING
router.get("/listing/:id", async (req, res) => {
  try {
    const bookings = await Booking.find({
      listing: req.params.id,
      status: { $in: ["pending", "confirmed"] }
    }).select("checkIn checkOut");

    res.status(200).json(bookings);

  } catch (error) {
    console.log("Availability error:", error.message);

    res.status(500).json({
      message: "Server error while fetching availability"
    });
  }
});

// CREATE A BOOKING
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { listingId, checkIn, checkOut, guestsCount } = req.body;

    // Check required fields
    if (!listingId || !checkIn || !checkOut || guestsCount == null) {
      return res.status(400).json({
        message: "Please provide all booking details"
      });
    }

    // Validate dates
    const startDate = new Date(checkIn);
    const endDate = new Date(checkOut);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
      return res.status(400).json({
        message: "Please provide valid check-in and check-out dates"
      });
    }

    // Validate guest count
    const numberOfGuests = Number(guestsCount);

    if (!Number.isInteger(numberOfGuests) || numberOfGuests < 1) {
      return res.status(400).json({
        message: "Guest count must be a positive whole number"
      });
    }

    // Find property
    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({
        message: "Property not found"
      });
    }

    if (numberOfGuests > listing.maxGuests) {
      return res.status(400).json({
        message: "Guest count exceeds property capacity"
      });
    }

    // Check for overlapping bookings
    const existingBooking = await Booking.findOne({
      listing: listingId,
      status: { $in: ["pending", "confirmed"] },
      checkIn: { $lt: endDate },
      checkOut: { $gt: startDate }
    });

    if (existingBooking) {
      return res.status(409).json({
        message: "Property is already booked for these dates"
      });
    }

    // Calculate number of nights
    const millisecondsPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.ceil(
      (endDate - startDate) / millisecondsPerDay
    );

    const totalPrice = nights * listing.price;

    // Save booking
    const booking = await Booking.create({
      listing: listingId,
      guest: req.user.id,
      checkIn: startDate,
      checkOut: endDate,
      guestsCount: numberOfGuests,
      totalPrice,
      status: "pending"
    });

    res.status(201).json({
      message: "Booking created successfully",
      booking
    });

  } catch (error) {
    console.log("Booking error:", error.message);

    res.status(500).json({
      message: "Server error while creating booking"
    });
  }
});

// GET MY BOOKINGS
router.get("/my-bookings", authMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({
      guest: req.user.id
    })
      .populate("listing")
      .sort({ createdAt: -1 });

    res.status(200).json(bookings);

  } catch (error) {
    console.log("Get bookings error:", error.message);

    res.status(500).json({
      message: "Server error while fetching bookings"
    });
  }
});

module.exports = router;
