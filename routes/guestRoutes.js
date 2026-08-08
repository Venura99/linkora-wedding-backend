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

// SELF-ENTRY RSVP (event.rsvpMode === "self" — guest types their own name & headcount)
router.post("/self", async (req, res) => {
  try {
    const { eventId, name, guestCount, attending, wish } = req.body;

    const guest = new Guest({
      eventId,
      name,
      guestCount: guestCount ? Number(guestCount) : 1,
      token: crypto.randomBytes(8).toString("hex"),
      attending,
      wish: wish || "",
      respondedAt: new Date()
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

// UPDATE GUEST (couple edits name/count, and/or sets attendance manually)
router.put("/:id", async (req, res) => {
  try {
    const { name, guestCount, attending, wish } = req.body;

    const update = {};
    if (name !== undefined) update.name = name;
    if (guestCount !== undefined) update.guestCount = guestCount;
    if (attending !== undefined) {
      update.attending = attending;
      update.respondedAt = new Date();
    }
    if (wish !== undefined) update.wish = wish;

    const guest = await Guest.findByIdAndUpdate(
      req.params.id,
      { $set: update },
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
