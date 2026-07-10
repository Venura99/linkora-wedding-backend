const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const Guest = require("../models/Guest");
const Event = require("../models/Event");

// CREATE GUEST (couple adds a guest + generates their personal link)
router.post("/", async (req, res) => {
  try {
    const { eventId, name, guestCount } = req.body;

    const guest = new Guest({
      eventId,
      name,
      guestCount: guestCount ? Number(guestCount) : 1,
      token: crypto.randomBytes(8).toString("hex")
    });

    await guest.save();
    res.json(guest);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// LIST GUESTS FOR AN EVENT (dashboard)
router.get("/event/:eventId", async (req, res) => {
  try {
    const guests = await Guest.find({ eventId: req.params.eventId })
      .sort({ createdAt: -1 });

    res.json(guests);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// GET GUEST + EVENT BY TOKEN (public personal invite link)
router.get("/token/:token", async (req, res) => {
  try {
    const guest = await Guest.findOne({ token: req.params.token });
    if (!guest) return res.status(404).send("Invite not found");

    const event = await Event.findById(guest.eventId);
    res.json({ guest, event });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// SUBMIT RSVP RESPONSE (guest marks attendance + wish)
router.patch("/token/:token", async (req, res) => {
  try {
    const { attending, wish } = req.body;

    const guest = await Guest.findOneAndUpdate(
      { token: req.params.token },
      { attending, wish, respondedAt: new Date() },
      { new: true }
    );

    if (!guest) return res.status(404).send("Invite not found");
    res.json(guest);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// UPDATE GUEST INFO (couple edits name/count)
router.put("/:id", async (req, res) => {
  try {
    const { name, guestCount } = req.body;

    const guest = await Guest.findByIdAndUpdate(
      req.params.id,
      { $set: { name, guestCount } },
      { new: true }
    );

    res.json(guest);
  } catch (err) {
    res.status(500).send(err.message);
  }
});

// DELETE GUEST
router.delete("/:id", async (req, res) => {
  try {
    await Guest.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

module.exports = router;
