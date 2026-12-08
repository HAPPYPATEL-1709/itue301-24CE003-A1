
const express = require("express");
const router = express.Router();

const Hub = require("../models/Hub");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

// GET ALL HUBS
router.get("/", async (req, res, next) => {
  try {
    const hubs = await Hub.find();

    res.status(200).json({
      success: true,
      hubs
    });
  } catch (error) {
    next(error);
  }
});

// TOGGLE HUB OPERATIONAL STATUS
router.patch("/:id", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found"
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    res.status(200).json({
      success: true,
      message: "Hub updated successfully",
      hub
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
