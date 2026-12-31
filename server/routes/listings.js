
const express = require("express");
const router = express.Router();

const Listing = require("../models/Listing");
const authMiddleware = require("../middleware/authMiddleware");
const hostMiddleware = require("../middleware/hostMiddleware");

// CONVERT PROPERTY ADDRESS INTO MAP COORDINATES
async function getCoordinates(address) {
  const url = new URL(
    "https://nominatim.openstreetmap.org/search"
  );

  url.searchParams.set("q", address + ", India");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "in");

  const response = await fetch(url, {
    headers: {
      "User-Agent": "StayNest/1.0"
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error("Location service is unavailable.");
  }

  const results = await response.json();

  if (!results.length) {
    return null;
  }

  const lat = Number(results[0].lat);
  const lng = Number(results[0].lon);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  return { lat, lng };
}

// CREATE PROPERTY - HOST ONLY
router.post("/", authMiddleware, hostMiddleware, async (req, res) => {
  try {
    const { location } = req.body;

    if (typeof location !== "string" || !location.trim()) {
      return res.status(400).json({
        message: "Please enter the full property address."
      });
    }

    const coordinates = await getCoordinates(location.trim());

    if (!coordinates) {
      return res.status(400).json({
        message: "Address not found. Please enter a more complete property address."
      });
    }

    const listing = await Listing.create({
      ...req.body,
      location: location.trim(),
      lat: coordinates.lat,
      lng: coordinates.lng,
      host: req.user._id
    });

    res.status(201).json(listing);

  } catch (error) {
    console.error("Property creation error:", error);

    res.status(500).json({
      message: error.message || "Unable to create property."
    });
  }
});

// GET ALL MY PROPERTIES - HOST ONLY
router.get("/mine/all", authMiddleware, hostMiddleware, async (req, res) => {
  try {
    const listings = await Listing.find({
      host: req.user._id
    }).sort({ createdAt: -1 });

    res.status(200).json(listings);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// GET ALL PROPERTIES WITH FILTERS - PUBLIC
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
    res.status(500).json({
      message: error.message
    });
  }
});

// GET ONE PROPERTY BY ID - PUBLIC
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

// UPDATE MY PROPERTY - HOST ONLY
router.put("/:id", authMiddleware, hostMiddleware, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        message: "Property not found"
      });
    }

    if (listing.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot edit another host's property."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "location",
      "price",
      "images",
      "propertyType",
      "bedrooms",
      "bathrooms",
      "maxGuests"
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        listing[field] = req.body[field];
      }
    });

    await listing.save();

    res.status(200).json({
      message: "Property updated successfully",
      listing
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// DELETE MY PROPERTY - HOST ONLY
router.delete("/:id", authMiddleware, hostMiddleware, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);

    if (!listing) {
      return res.status(404).json({
        message: "Property not found"
      });
    }

    if (listing.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "You cannot delete another host's property."
      });
    }

    await Listing.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Property deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
