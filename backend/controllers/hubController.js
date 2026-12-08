
const Hub = require("../models/Hub");
const cache = require("../config/cache");

const updateHub = async (req, res, next) => {
  try {
    const hub = await Hub.findByIdAndUpdate(
      req.params.id,
      { isOperational: req.body.isOperational },
      { new: true, runValidators: true }
    );

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found"
      });
    }

    // Clear old cached hub data
    cache.del("hubs");

    return res.status(200).json({
      success: true,
      message: "Hub updated successfully",
      hub
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { getHubs, updateHub };
