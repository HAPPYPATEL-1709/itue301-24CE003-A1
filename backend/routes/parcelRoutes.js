
const express = require("express");
const router = express.Router();

const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

// BOOK PARCEL
router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const {
        originHubId,
        destinationCity,
        weightKg,
        serviceType
      } = req.body;

      const hub = await Hub.findById(originHubId);

      if (!hub || !hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Origin hub does not exist or is not operational"
        });
      }

      const weight = Number(weightKg);

      const charge = Math.round(
        (50 + 20 * weight) *
        (serviceType === "express" ? 1.5 : 1)
      );

      const trackingId =
        "SP" + Date.now() + Math.floor(Math.random() * 1000);

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity,
        weightKg: weight,
        serviceType,
        charge
      });

      res.status(201).json({
        success: true,
        message: "Parcel booked successfully",
        parcel
      });

    } catch (error) {
      next(error);
    }
  }
);

// GET CUSTOMER PARCELS
router.get(
  "/my",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      const parcels = await Parcel.find({
        customerId: req.user.id
      })
        .sort({ createdAt: -1 })
        .populate("originHubId", "name city");

      res.status(200).json({
        success: true,
        parcels
      });

    } catch (error) {
      next(error);
    }
  }
);

// CANCEL PARCEL
router.patch(
  "/:id/cancel",
  authGuard,
  async (req, res, next) => {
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
          message: "You cannot cancel another customer's parcel"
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

      res.status(200).json({
        success: true,
        message: "Parcel cancelled successfully",
        parcel
      });

    } catch (error) {
      next(error);
    }
  }
);

// UPDATE PARCEL STATUS
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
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
      const nextStatus = FLOW[currentIndex + 1];

      if (!nextStatus) {
        return res.status(400).json({
          success: false,
          message: "Parcel cannot move to another status"
        });
      }

      parcel.status = nextStatus;
      await parcel.save();

      res.status(200).json({
        success: true,
        message: "Parcel status updated",
        parcel
      });

    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;
