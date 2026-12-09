
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Review = require("../models/Review");
const Booking = require("../models/Booking");
const Listing = require("../models/Listing");
const authMiddleware = require("../middleware/authMiddleware");

// CREATE A REVIEW
router.post("/", authMiddleware, async (req, res) => {
  try {
    // Only customers can review
    if (req.user.role !== "guest") {
      return res.status(403).json({
        message: "Only customers can submit reviews."
      });
    }

    const { listingId, rating, comment } = req.body;

    if (!listingId || rating === undefined || !comment || !comment.trim()) {
      return res.status(400).json({
        message: "Please provide listing, rating and comment."
      });
    }

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({
        message: "Invalid property ID."
      });
    }

    const numberRating = Number(rating);

    if (
      !Number.isInteger(numberRating) ||
      numberRating < 1 ||
      numberRating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5."
      });
    }

    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({
        message: "Property not found."
      });
    }

    // Check completed and confirmed stay
    const stayed = await Booking.findOne({
      listing: listingId,
      guest: req.user._id,
      status: "confirmed",
      checkOut: { $lte: new Date() }
    });

    if (!stayed) {
      return res.status(403).json({
        message: "Only customers who completed a confirmed stay can review."
      });
    }

    // Prevent duplicate reviews
    const existingReview = await Review.findOne({
      listing: listingId,
      guest: req.user._id
    });

    if (existingReview) {
      return res.status(409).json({
        message: "You have already reviewed this property."
      });
    }

    const review = await Review.create({
      listing: listingId,
      guest: req.user._id,
      rating: numberRating,
      comment: comment.trim()
    });

    res.status(201).json({
      message: "Review submitted successfully.",
      review
    });

  } catch (error) {
    console.log("Review error:", error.message);

    res.status(500).json({
      message: "Server error while submitting review."
    });
  }
});

// GET REVIEWS AND AVERAGE RATING
router.get("/listing/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid property ID."
      });
    }

    const reviews = await Review.find({
      listing: req.params.id
    }).populate("guest", "name");

    const stats = await Review.aggregate([
      {
        $match: {
          listing: new mongoose.Types.ObjectId(req.params.id)
        }
      },
      {
        $group: {
          _id: "$listing",
          avg: { $avg: "$rating" },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      reviews,
      avg: stats[0]?.avg || 0,
      count: stats[0]?.count || 0
    });

  } catch (error) {
    console.log("Get reviews error:", error.message);

    res.status(500).json({
      message: "Server error while fetching reviews."
    });
  }
});

module.exports = router;
