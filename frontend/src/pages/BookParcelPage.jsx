
import { useState } from "react";

function BookParcelPage() {
  const [originHub, setOriginHub] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");

  const estimate = Math.round(
    (50 + 20 * Number(weightKg)) *
    (serviceType === "express" ? 1.5 : 1)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Estimated Charge: ₹" + estimate);
  };

  return (
    <div className="container">
      <h1>Book Your Parcel</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Origin Hub"
          value={originHub}
          onChange={(e) => setOriginHub(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Destination City"
          value={destinationCity}
          onChange={(e) => setDestinationCity(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Weight in KG"
          min="0.1"
          max="30"
          step="0.1"
          value={weightKg}
          onChange={(e) => setWeightKg(e.target.value)}
          required
        />

        <select
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          <option value="standard">Standard</option>
          <option value="express">Express</option>
        </select>

        <h3>Estimated charge: ₹{estimate}</h3>

        <button type="submit">Book Parcel</button>
      </form>
    </div>
  );
}

export default BookParcelPage;
