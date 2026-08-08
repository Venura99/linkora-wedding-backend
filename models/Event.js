const mongoose = require("mongoose");
// const Event = require('../models/Event');
const EventSchema = new mongoose.Schema({
  slug: { type: String, required: true, unique: true },

  template: { type: String, default: "classic" },

  // "managed" = couple creates guest + link per invitee (default)
  // "self"    = guest types their own name & headcount when RSVPing
  // "manual"  = couple creates guest AND sets attendance themselves in the
  //             dashboard — no link, no guest-facing RSVP form at all
  rsvpMode: { type: String, enum: ["managed", "self", "manual"], default: "managed" },

  groom: String,
  bride: String,
  date: String,
  location: String,

  themeColor: { type: String, default: "#d4af37" },
  musicUrl: String,

  gallery: [String],

   parents: {
    groom: String,
    bride: String
  },

  story: [
    {
      title: String,
      description: String
    }
  ],

  schedule: [
    {
      name: String,
      time: String
    }
  ],

  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Event", EventSchema);