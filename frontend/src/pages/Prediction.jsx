import React, { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";

export default function Prediction() {
  const [form, setForm] = useState({
    bedrooms: "",
    bathrooms: "",
    area: "",
    postal_code: "",
    floors: "1.0",
    waterfront: "0",
    views: "0",
    condition: "3",
    grade: "7",
    basement_area: "0",
    built_year: "2000",
    renovation_year: "0",
    latitude: "47.6062",
    longitude: "-122.3321",
    lot_area: "",
    schools_nearby: "2",
    airport_distance: "50"
  });

  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPrice(null);

    try {
      const requestData = {
        bedrooms: parseInt(form.bedrooms),
        bathrooms: parseFloat(form.bathrooms),
        area: parseFloat(form.area),
        postal_code: parseInt(form.postal_code),
        floors: parseFloat(form.floors),
        waterfront: parseInt(form.waterfront),
        views: parseInt(form.views),
        condition: parseInt(form.condition),
        grade: parseInt(form.grade),
        basement_area: parseFloat(form.basement_area),
        built_year: parseInt(form.built_year),
        renovation_year: parseInt(form.renovation_year),
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        lot_area: parseFloat(form.lot_area),
        schools_nearby: parseInt(form.schools_nearby),
        airport_distance: parseFloat(form.airport_distance)
        // 2 dummy features are added in backend, no need to send from frontend
      };

      const res = await axios.post("http://127.0.0.1:8000/predict", requestData);
      setPrice(res.data.predicted_price);
    } catch (error) {
      console.error("Prediction error:", error);
      alert("Error fetching prediction! Please check your input values.");
    } finally {
      setLoading(false);
    }
  };

  const inputFields = [
    { name: "bedrooms", label: "Number of Bedrooms", type: "number", min: "1", step: "1" },
    { name: "bathrooms", label: "Number of Bathrooms", type: "number", min: "1", step: "0.5" },
    { name: "area", label: "Living Area (sq ft)", type: "number", min: "100", step: "1" },
    { name: "postal_code", label: "Postal Code", type: "number", min: "10000", step: "1" },
    { name: "floors", label: "Number of Floors", type: "number", min: "1", step: "0.5" },
    { name: "waterfront", label: "Waterfront Present", type: "number", min: "0", max: "1" },
    { name: "views", label: "Number of Views", type: "number", min: "0", max: "4" },
    { name: "condition", label: "Condition of House (1-5)", type: "number", min: "1", max: "5" },
    { name: "grade", label: "Grade of House (1-13)", type: "number", min: "1", max: "13" },
    { name: "basement_area", label: "Basement Area (sq ft)", type: "number", min: "0" },
    { name: "built_year", label: "Built Year", type: "number", min: "1900", max: "2024" },
    { name: "renovation_year", label: "Renovation Year (0 if none)", type: "number", min: "0" },
    { name: "latitude", label: "Latitude", type: "number", step: "0.0001" },
    { name: "longitude", label: "Longitude", type: "number", step: "0.0001" },
    { name: "lot_area", label: "Lot Area (sq ft)", type: "number", min: "0" },
    { name: "schools_nearby", label: "Number of Schools Nearby", type: "number", min: "0" },
    { name: "airport_distance", label: "Distance from Airport (km)", type: "number", min: "0" }
  ];

  return (
    <div
      className="flex flex-col items-center py-16 px-6 min-h-screen"
      style={{
        backgroundImage: `url('/predbg.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <motion.h2 
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-3xl font-bold text-primary mb-8"
      >
        House Price Prediction
      </motion.h2>
      <motion.form
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        onSubmit={handleSubmit}
        className="bg-accent p-8 rounded-2xl shadow-lg w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {inputFields.map((field, index) => (
          <motion.div 
            key={field.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
            className="flex flex-col"
          >
            <label className="block mb-2 text-sm">{field.label}:</label>
            <motion.input
              whileFocus={{ scale: 1.02 }}
              type={field.type}
              name={field.name}
              value={form[field.name]}
              onChange={handleChange}
              className="w-full p-2 rounded bg-dark border border-gray-600 text-white focus:outline-none focus:border-primary transition-all"
              {...field}
              required
            />
          </motion.div>
        ))}

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          className="bg-primary text-dark px-6 py-2 rounded-lg font-semibold hover:bg-yellow-400 transition w-full md:col-span-2"
          disabled={loading}
        >
          {loading ? "Predicting..." : "Predict Price"}
        </motion.button>
      </motion.form>

      {price && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
          className="mt-6 bg-accent px-6 py-4 rounded-lg shadow-md"
        >
          <h3 className="text-xl text-primary font-semibold">
            Predicted Price: ₹{price.toLocaleString()}
          </h3>
        </motion.div>
      )}
    </div>
  );
}