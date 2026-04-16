import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import HouseCard from "../components/HouseCard";
import Chatbot from "../components/ChatBot";
import MapView from "../components/MapView";
import PowerBIDashboard from "../components/PowerBIDashboard";
import { ChevronDownIcon, ChevronUpIcon, HomeIcon } from "@heroicons/react/24/outline";
import { motion, AnimatePresence } from "framer-motion";

const Dashboard = () => {
  const [houses, setHouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showHouses, setShowHouses] = useState(false);
  const [displayCount, setDisplayCount] = useState(6);

  // Array of house images - add more image URLs here
  const houseImages = [
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
    "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800",
    "https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800",
    "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800",
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800",
  ];

  useEffect(() => {
    fetch("/House Price India.csv")
      .then((response) => response.text())
      .then((csvData) => {
        Papa.parse(csvData, {
          header: true,
          complete: function (results) {
            const validLocations = results.data
              .filter(
                (row) =>
                  row.Lattitude &&
                  row.Longitude &&
                  !isNaN(parseFloat(row.Lattitude)) &&
                  !isNaN(parseFloat(row.Longitude))
              )
              .slice(0, 200)
              .map((row, index) => ({
                Lattitude: parseFloat(row.Lattitude),
                Longitude: parseFloat(row.Longitude),
                price: row.price || "N/A",
                bedrooms: row["number of bedrooms"] || "N/A",
                bathrooms: row["number of bathrooms"] || "N/A",
                areaSqft: row["living area"] || "N/A",
                formattedPrice: row.Price
                  ? `₹${Number(row.Price).toLocaleString()}`
                  : "N/A",
                image: houseImages[index % houseImages.length], // Cycle through images
              }));
            setHouses(validLocations);
            setLoading(false);
          },
          error: function (error) {
            console.error("Error parsing CSV:", error);
            setLoading(false);
          },
        });
      })
      .catch((error) => {
        console.error("Error fetching CSV:", error);
        setLoading(false);
      });
  }, []);

  const handleLoadMore = () => {
    setDisplayCount(prev => Math.min(prev + 6, houses.length));
  };

  const visibleHouses = houses.slice(0, displayCount);
  const hasMore = displayCount < houses.length;

  return (
    <div style={{ padding: "40px", minHeight: "100vh" }}>
      <motion.h1 
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        style={{ color: "var(--accent)", textAlign: "center", marginBottom: "40px", fontSize: "2.5rem" }}
      >
        Real Estate Analytics Dashboard
      </motion.h1>

      {/* Power BI Dashboard - First Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        style={{
          marginBottom: "60px",
          width: "100%",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            color: "var(--accent)",
            marginBottom: "20px",
            fontSize: "1.8rem",
            fontWeight: "600",
          }}
        >
          Power BI Insights
        </h2>
        <div
          style={{
            height: "900px",
            width: "100%",
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            border: "1px solid #e0e0e0",
            backgroundColor: "#ffffff",
          }}
        >
          <PowerBIDashboard />
        </div>
      </motion.div>

      {/* Map View - Second Section */}
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.4 }}
        style={{ marginTop: "60px", marginBottom: "60px" }}
      >
        <h2 style={{ textAlign: "center", color: "var(--accent)", fontSize: "1.8rem", fontWeight: "600", marginBottom: "20px" }}>
          🗺️ Property Locations
        </h2>
        {loading ? (
          <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
            <p>Loading map data...</p>
          </div>
        ) : (
          <div style={{ 
            borderRadius: "16px", 
            overflow: "hidden", 
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            border: "1px solid #e0e0e0"
          }}>
            <MapView items={houses} zoom={12} />
          </div>
        )}
      </motion.div>

      {/* Browse Houses Button - Collapsible Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.6 }}
        style={{ 
          marginTop: "60px",
          marginBottom: "40px" 
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0 8px 30px rgba(255,214,10,0.5)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowHouses(!showHouses)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "12px",
              padding: "18px 36px",
              fontSize: "1.1rem",
              fontWeight: "700",
              color: "#000",
              background: "linear-gradient(135deg, #FFD60A 0%, #FFC700 100%)",
              border: "none",
              borderRadius: "14px",
              cursor: "pointer",
              boxShadow: "0 6px 24px rgba(255,214,10,0.4)",
              transition: "all 0.3s ease",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            <HomeIcon style={{ width: "26px", height: "26px", strokeWidth: 2.5 }} />
            <span>{showHouses ? "Hide" : "Browse"} Available Properties</span>
            {showHouses ? (
              <ChevronUpIcon style={{ width: "22px", height: "22px", strokeWidth: 2.5 }} />
            ) : (
              <ChevronDownIcon style={{ width: "22px", height: "22px", strokeWidth: 2.5 }} />
            )}
          </motion.button>
        </div>

        <AnimatePresence>
          {showHouses && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              <motion.div
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <h2 
                  style={{ 
                    textAlign: "center", 
                    color: "var(--accent)", 
                    fontSize: "1.8rem", 
                    fontWeight: "600",
                    marginBottom: "30px" 
                  }}
                >
                  🏘️ Property Listings
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loading ? (
                    <p style={{ gridColumn: "1 / -1", textAlign: "center", color: "#666" }}>
                      Loading properties...
                    </p>
                  ) : (
                    visibleHouses.map((house, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                      >
                        <HouseCard
                          title={`Property #${index + 1}`}
                          location={`${house.Lattitude.toFixed(4)}, ${house.Longitude.toFixed(4)}`}
                          beds={house.bedrooms}
                          baths={house.bathrooms}
                          areaSqft={`${house.areaSqft}`}
                          priceTag={house.formattedPrice}
                          image={house.image}
                        />
                      </motion.div>
                    ))
                  )}
                </div>

                {/* Load More Button */}
                {hasMore && (
                  <div style={{ textAlign: "center", marginTop: "40px" }}>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleLoadMore}
                      style={{
                        padding: "14px 32px",
                        fontSize: "1rem",
                        fontWeight: "600",
                        color: "#000",
                        background: "linear-gradient(135deg, #FFD60A 0%, #FFC700 100%)",
                        border: "none",
                        borderRadius: "12px",
                        cursor: "pointer",
                        boxShadow: "0 4px 16px rgba(255,214,10,0.3)",
                        transition: "all 0.3s ease",
                      }}
                    >
                      Load More Properties ({houses.length - displayCount} remaining)
                    </motion.button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <Chatbot />
    </div>
  );
};

export default Dashboard;