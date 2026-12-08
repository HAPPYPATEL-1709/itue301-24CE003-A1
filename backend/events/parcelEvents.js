
const EventEmitter = require("events");

// Create one shared event emitter
class ParcelEvents extends EventEmitter {}

const parcelEvents = new ParcelEvents();

module.exports = parcelEvents;
