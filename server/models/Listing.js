
const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },

    description: {
      type: String,
      required: true
    },

    location: {
      type: String,
      required: true
    },
    lat: {
  type: Number
},
lng: {
  type: Number
},

    price: {
      type: Number,
      required: true
    },

    images: {
      type: [String],
      default: []
    },

    propertyType: {
      type: String,
      default: "Apartment"
    },

    bedrooms: {
      type: Number,
      default: 1
    },

    bathrooms: {
      type: Number,
      default: 1
    },

    maxGuests: {
      type: Number,
      default: 2
    },

    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Listing", listingSchema);
