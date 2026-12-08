const {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
} = require("../controllers/parcelController");


router.patch(
  "/:id/cancel",
  authGuard,
  authorize("customer"),
  cancelParcel
);

router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  updateParcelStatus
);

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
