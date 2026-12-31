
const express = require("express");
const router = express.Router();

const Listing = require("../models/Listing");
const authMiddleware = require("../middleware/authMiddleware");
const hostMiddleware = require("../middleware/hostMiddleware");

// Cache previously searched addresses
const coordinateCache = new Map();

// Respect OpenStreetMap's public service rate limit
let lastRequestTime = 0;
let requestQueue = Promise.resolve();

async function searchNominatim(query) {
  const cacheKey = query.toLowerCase().trim();

  if (coordinateCache.has(cacheKey)) {
    return coordinateCache.get(cacheKey);
  }

  const request = requestQueue.then(async () => {
    const wait = 1100 - (Date.now() - lastRequestTime);

    if (wait > 0) {
      await new Promise((resolve) => setTimeout(resolve, wait));
    }

    lastRequestTime = Date.now();

    const url = new URL(
      "https://nominatim.openstreetmap.org/search"
    );

    url.searchParams.set("q", query);
    url.searchParams.set("format", "jsonv2");
    url.searchParams.set("limit", "1");
    url.searchParams.set("countrycodes", "in");

    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "StayNest/1.0 (https://airbnb-clone-three-ochre.vercel.app)"
      },
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error("Location service is unavailable.");
    }

    const results = await response.json();

    if (!results.length) {
      coordinateCache.set(cacheKey, null);
      return null;
    }

    const lat = Number(results[0].lat);
    const lng = Number(results[0].lon);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return null;
    }

    const coordinates = { lat, lng };

    coordinateCache.set(cacheKey, coordinates);

    return coordinates;
  });

  requestQueue = request.catch(() => null);

  return request;
}

// AUTOMATIC ADDRESS FALLBACK SEARCH
async function getCoordinates(address) {
  const cleanParts = address
    .split(",")
    .map((part) => part.trim())
    .filter(
      (part) =>
        part &&
        !/^india$/i.test(part) &&
        !/^\d{6}$/.test(part)
    );

  const queries = [];

  // 1. Search the complete address
  queries.push(cleanParts.join(", ") + ", India");

  // 2. Search property name with city and state
  if (cleanParts.length >= 3) {
    const propertyName = cleanParts[0];
    const cityAndState = cleanParts.slice(-2);

    queries.push(
      [propertyName, ...cityAndState].join(", ") + ", India"
    );

    // 3. Search property name with city
    queries.push(
      [propertyName, cityAndState[0]].join(", ") + ", India"
    );
  }

  const uniqueQueries = [...new Set(queries)];

  for (const query of uniqueQueries) {
    const coordinates = await searchNominatim(query);

    if (coordinates) {
      return coordinates;
    }
  }

  return null;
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
        message:
          "Location not found. Please check the property name, city and state."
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

    // Recalculate coordinates if the address changes
    if (
      req.body.location !== undefined &&
      req.body.location !== listing.location
    ) {
      if (
        typeof req.body.location !== "string" ||
        !req.body.location.trim()
      ) {
        return res.status(400).json({
          message: "Please enter a valid property address."
        });
      }

      const coordinates = await getCoordinates(
        req.body.location.trim()
      );

      if (!coordinates) {
        return res.status(400).json({
          message: "New address not found. Please check the address."
        });
      }

      listing.location = req.body.location.trim();
      listing.lat = coordinates.lat;
      listing.lng = coordinates.lng;
    }

    const allowedFields = [
      "title",
      "description",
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
    console.error("Property update error:", error);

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
