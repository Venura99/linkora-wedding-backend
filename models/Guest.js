const mongoose = require("mongoose");

const GuestSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Event",
    required: true
  },

  name: {
    type: String,
    required: true
  },

  guestCount: {
    type: Number,
    default: 1
  },

  token: {
    type: String,
    required: true,
    unique: true
  },

  // null = not yet responded
  attending: {
    type: Boolean,
    default: null
  },

  wish: {
    type: String,
    default: ""
  },

  respondedAt: Date,

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Guest", GuestSchema);
