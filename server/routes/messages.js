
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const Listing = require("../models/Listing");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");

// Start or find a conversation with a property's host
router.post("/start/:listingId", authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== "guest") {
      return res.status(403).json({
        message: "Only customers can start conversations."
      });
    }

    const { listingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(listingId)) {
      return res.status(400).json({ message: "Invalid property ID." });
    }

    const listing = await Listing.findById(listingId);

    if (!listing) {
      return res.status(404).json({ message: "Property not found." });
    }

    if (listing.host.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot message yourself."
      });
    }

    let conversation = await Conversation.findOne({
      guest: req.user._id,
      host: listing.host,
      listing: listing._id
    });

    if (!conversation) {
      conversation = await Conversation.create({
        guest: req.user._id,
        host: listing.host,
        listing: listing._id
      });
    }

    res.status(200).json({
      message: "Conversation ready.",
      conversation
    });
  } catch (error) {
    console.error("Start conversation error:", error);
    res.status(500).json({ message: "Unable to start conversation." });
  }
});

// Get the logged-in user's conversations
router.get("/", authMiddleware, async (req, res) => {
  try {
    if (!["guest", "host"].includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied." });
    }

    const filter = req.user.role === "host"
      ? { host: req.user._id }
      : { guest: req.user._id };

    const conversations = await Conversation.find(filter)
      .populate("guest", "name")
      .populate("host", "name")
      .populate("listing", "title images location")
      .sort({ lastMessageAt: -1 });

    res.json(conversations);
  } catch (error) {
    console.error("Get conversations error:", error);
    res.status(500).json({ message: "Unable to load conversations." });
  }
});

// Get messages in one conversation
router.get("/:conversationId", authMiddleware, async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({ message: "Invalid conversation ID." });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    const isParticipant =
      conversation.guest.toString() === req.user._id.toString() ||
      conversation.host.toString() === req.user._id.toString();

    if (!isParticipant) {
      return res.status(403).json({ message: "Access denied." });
    }

    const messages = await Message.find({
      conversation: conversationId
    })
      .populate("sender", "name role")
      .sort({ createdAt: 1 });

    res.json({ conversation, messages });
  } catch (error) {
    console.error("Get messages error:", error);
    res.status(500).json({ message: "Unable to load messages." });
  }
});

// Send a message
router.post("/:conversationId/send", authMiddleware, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({ message: "Invalid conversation ID." });
    }

    if (typeof text !== "string" || !text.trim() || text.trim().length > 5000) {
      return res.status(400).json({
        message: "Message must contain 1 to 5000 characters."
      });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    const isParticipant =
      conversation.guest.toString() === req.user._id.toString() ||
      conversation.host.toString() === req.user._id.toString();

    if (!isParticipant || !["guest", "host"].includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied." });
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      text: text.trim()
    });

    conversation.lastMessage = text.trim();
    conversation.lastMessageAt = new Date();
    await conversation.save();

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "name role");

    res.status(201).json({
      message: "Message sent.",
      data: populatedMessage
    });
  } catch (error) {
    console.error("Send message error:", error);
    res.status(500).json({ message: "Unable to send message." });
  }
});

// Mark messages received from the other person as read
router.patch("/:conversationId/read", authMiddleware, async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({ message: "Invalid conversation ID." });
    }

    const conversation = await Conversation.findById(conversationId);

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found." });
    }

    const isGuest = conversation.guest.toString() === req.user._id.toString();
    const isHost = conversation.host.toString() === req.user._id.toString();

    if ((!isGuest && !isHost) || !["guest", "host"].includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied." });
    }

    await Message.updateMany(
      {
        conversation: conversationId,
        sender: { $ne: req.user._id },
        readAt: null
      },
      { $set: { readAt: new Date() } }
    );

    res.json({ message: "Messages marked as read." });
  } catch (error) {
    console.error("Mark messages read error:", error);
    res.status(500).json({ message: "Unable to update messages." });
  }
});

module.exports = router;
