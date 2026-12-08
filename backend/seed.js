
require("dotenv").config();

const mongoose = require("mongoose");
const Hub = require("./models/Hub");

const seedHubs = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Hub.deleteMany({});

    const hubs = [
      {
        name: "Surat Main Hub",
        city: "Surat",
        pincode: "395001",
        isOperational: true
      },
      {
        name: "Ahmedabad Hub",
        city: "Ahmedabad",
        pincode: "380001",
        isOperational: true
      },
      {
        name: "Vadodara Hub",
        city: "Vadodara",
        pincode: "390001",
        isOperational: false
      }
    ];

    await Hub.insertMany(hubs);

    console.log("Three hubs inserted successfully");

  } catch (error) {
    console.log("Seed Error:", error.message);

  } finally {
    await mongoose.disconnect();
  }
};

seedHubs();
