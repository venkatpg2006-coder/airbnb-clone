
const express = require("express");
const router = express.Router();

const Listing = require("../models/Listing");
const authMiddleware = require("../middleware/authMiddleware");

// CREATE PROPERTY
router.post("/", authMiddleware, async (req, res) => {
  try {
    const listing = await Listing.create({
      ...req.body,
      host: req.user.id
    });

    res.status(201).json(listing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ALL MY PROPERTIES (HOST DASHBOARD)
router.get("/mine/all", authMiddleware, async (req, res) => {
  try {
    const listings = await Listing.find({
      host: req.user.id
    }).sort({ createdAt: -1 });

    res.status(200).json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ALL PROPERTIES WITH FILTERS
router.get("/", async (req, res) => {
  try {
    const { city, maxPrice } = req.query;
    const filter = {};

    if (city && city.trim() !== "") {
      const safeCity = city.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.location = new RegExp(safeCity, "i");
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      const price = Number(maxPrice);

      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          message: "Please enter a valid maximum price."
        });
      }

      filter.price = { $lte: price };
    }

    const listings = await Listing.find(filter)
      .populate("host", "name email")
      .sort({ createdAt: -1 });

    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET ONE PROPERTY BY ID
router.get("/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate("host", "name email");

    if (!listing) {
      return res.status(404).json({
        message: "Property not found"
      });
    }

    res.status(200).json(listing);
  } catch (error) {
    res.status(500).json({
      message: "Server error while fetching property"
    });
  }
});

// DELETE MY PROPERTY
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        message: "Property not found"
      });
    }

    if (listing.host.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You cannot delete another host's property"
      });
    }

    await Listing.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Property deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
