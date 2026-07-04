const express = require("express");
const Note = require("../models/Note");
const { protect } = require("../middleware/auth");

const router = express.Router();

// All note routes are protected
router.use(protect);

// GET all notes of logged-in user
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ pinned: -1, createdAt: -1 });
    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single note
router.get("/:id", async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });
    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }
    res.status(200).json({ success: true, data: note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE a note
router.post("/", async (req, res) => {
  try {
    const { title, content, tag, pinned } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: "Title and content are required" });
    }

    const note = await Note.create({
      user: req.user._id,
      title,
      content,
      tag,
      pinned,
    });

    res.status(201).json({ success: true, message: "Note created", data: note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// UPDATE a note
router.put("/:id", async (req, res) => {
  try {
    let note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }

    note = await Note.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: "Note updated", data: note });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE a note
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

    if (!note) {
      return res.status(404).json({ success: false, message: "Note not found" });
    }

    await note.deleteOne();

    res.status(200).json({ success: true, message: "Note deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;