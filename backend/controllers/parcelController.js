
const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");

const parcelEvents = require("../events/parcelEvents");

// ==========================================
// BOOK PARCEL
// ==========================================
const bookParcel = async (req, res, next) => {
  try {
    const {
      originHubId,
      destinationCity,
      weightKg,
      serviceType
    } = req.body;

    // Validate input
    if (
      !destinationCity ||
      typeof weightKg !== "number" ||
      !["standard", "express"].includes(serviceType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid parcel details"
      });
    }

    // Find origin hub
    const hub = await Hub.findById(originHubId);

    if (!hub) {
      return res.status(400).json({
        success: false,
        message: "Origin hub not found"
      });
    }

    // Check hub operational status
    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Origin hub is not operational"
      });
    }

    // Calculate charge on server
    const multiplier =
      serviceType === "express" ? 1.5 : 1;

    const charge = (50 + 20 * weightKg) * multiplier;

    // Generate tracking ID
    const trackingId =
      "SP" + Date.now() + Math.floor(Math.random() * 1000);

    // Save parcel in MongoDB
    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity,
      weightKg,
      serviceType,
      charge
    });

    // Find customer details
    const customer = await Customer.findById(req.user.id);

    // Trigger background notification event
    if (customer) {
      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer.email
      });
    }

    // Send response immediately
    return res.status(201).json({
      success: true,
      message: "Parcel booked successfully",
      parcel
    });

  } catch (error) {
    next(error);
  }
};


// ==========================================
// GET MY PARCELS
// ==========================================
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({
      customerId: req.user.id
    })
      .populate("originHubId", "name city")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      parcels
    });

  } catch (error) {
    next(error);
  }
};


// ==========================================
// CANCEL PARCEL
// ==========================================
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You cannot cancel this parcel"
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: "Only booked parcels can be cancelled"
      });
    }

    parcel.status = "cancelled";

    await parcel.save();

    return res.status(200).json({
      success: true,
      message: "Parcel cancelled successfully",
      parcel
    });

  } catch (error) {
    next(error);
  }
};


// ==========================================
// UPDATE PARCEL STATUS (AGENT)
// ==========================================
const updateParcelStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    const FLOW = [
      "booked",
      "in-transit",
      "out-for-delivery",
      "delivered"
    ];

    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(req.body.status);

    if (
      currentIndex === -1 ||
      nextIndex !== currentIndex + 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid parcel status transition"
      });
    }

    parcel.status = req.body.status;

    await parcel.save();

    return res.status(200).json({
      success: true,
      message: "Parcel status updated successfully",
      parcel
    });

  } catch (error) {
    next(error);
  }
};


// ==========================================
// EXPORT ALL FUNCTIONS
// ==========================================
module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
