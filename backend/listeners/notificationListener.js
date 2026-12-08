
const parcelEvents = require("../events/parcelEvents");

parcelEvents.on("parcel-booked", async (data) => {
  console.log(
    "[NOTIFY] start:",
    new Date().toISOString()
  );

  try {
    // Simulate SMS notification for 2 seconds
    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log("[NOTIFY] SMS sent successfully");

    console.log("Tracking ID:", data.trackingId);
    console.log("Destination:", data.destinationCity);
    console.log("Customer Email:", data.email);

    console.log(
      "[NOTIFY] done:",
      new Date().toISOString()
    );

  } catch (error) {
    console.error("[NOTIFY] Error:", error.message);
  }
});
