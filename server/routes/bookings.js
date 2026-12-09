
const express = require("express");
const mongoose = require("mongoose");

const Booking = require("../models/Booking");
const Listing = require("../models/Listing");
const authMiddleware = require("../middleware/authMiddleware");
const hostMiddleware = require("../middleware/hostMiddleware");

const router = express.Router();

// GET UNAVAILABLE DATES FOR A LISTING
router.get("/listing/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid property ID"
      });
    }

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

// CREATE BOOKING - CUSTOMER ONLY
router.post("/", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "guest") {
      return res.status(403).json({
        message: "Only customers can book properties."
      });
    }

    const { listingId, checkIn, checkOut, guestsCount } = req.body;

    if (!listingId || !checkIn || !checkOut || guestsCount == null) {
      return res.status(400).json({
        message: "Please provide all booking details"
      });
    }

    if (!mongoose.isValidObjectId(listingId)) {
      return res.status(400).json({
        message: "Invalid property ID"
      });
    }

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

    const numberOfGuests = Number(guestsCount);

    if (!Number.isInteger(numberOfGuests) || numberOfGuests < 1) {
      return res.status(400).json({
        message: "Guest count must be a positive whole number"
      });
    }

    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({
        message: "Property not found"
      });
    }

    // Prevent hosts from booking their own properties
    if (listing.host.toString() === req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot book your own property."
      });
    }

    if (numberOfGuests > listing.maxGuests) {
      return res.status(400).json({
        message: "Guest count exceeds property capacity"
      });
    }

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

    const millisecondsPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.ceil(
      (endDate - startDate) / millisecondsPerDay
    );

    const totalPrice = nights * listing.price;

    const booking = await Booking.create({
      listing: listingId,
      guest: req.user._id,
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

// CUSTOMER - GET ONLY THEIR OWN BOOKINGS
router.get("/my-bookings", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "guest") {
      return res.status(403).json({
        message: "This page is available only for customers."
      });
    }

    const bookings = await Booking.find({
      guest: req.user._id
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

// HOST - VIEW BOOKINGS FOR OWN PROPERTIES
router.get(
  "/host/reservations",
  authMiddleware,
  hostMiddleware,
  async (req, res) => {
    try {
      const myListings = await Listing.find({
        host: req.user._id
      }).select("_id");

      const listingIds = myListings.map((listing) => listing._id);

      const bookings = await Booking.find({
        listing: { $in: listingIds }
      })
        .populate("listing", "title location price")
        .populate("guest", "name email")
        .sort({ createdAt: -1 });

      res.status(200).json(bookings);
    } catch (error) {
      console.log("Host reservations error:", error.message);

      res.status(500).json({
        message: "Server error while fetching reservations"
      });
    }
  }
);

// HOST - CONFIRM OR CANCEL BOOKINGS FOR OWN PROPERTIES
router.patch(
  "/host/reservations/:id/status",
  authMiddleware,
  hostMiddleware,
  async (req, res) => {
    try {
      const { status } = req.body;

      if (!["confirmed", "cancelled"].includes(status)) {
        return res.status(400).json({
          message: "Invalid booking status"
        });
      }

      const booking = await Booking.findById(req.params.id);

      if (!booking) {
        return res.status(404).json({
          message: "Booking not found"
        });
      }

      const listing = await Listing.findOne({
        _id: booking.listing,
        host: req.user._id
      });

      if (!listing) {
        return res.status(403).json({
          message: "You cannot manage this booking."
        });
      }

      if (booking.status === "cancelled") {
        return res.status(400).json({
          message: "This booking is already cancelled."
        });
      }

      booking.status = status;
      await booking.save();

      res.status(200).json({
        message: "Booking status updated successfully",
        booking
      });
    } catch (error) {
      console.log("Update booking error:", error.message);

      res.status(500).json({
        message: "Server error while updating booking"
      });
    }
  }
);

module.exports = router;
