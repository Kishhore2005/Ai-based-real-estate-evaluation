import React from "react";

export default function HouseCard({ image, title, location, beds, baths, areaSqft, priceTag }) {
  return (
    <div className="bg-accent rounded-2xl overflow-hidden ring-1 ring-white/10 shadow hover:shadow-xl transition">
      <div className="relative">
        <img src={image} alt={title} className="h-48 w-full object-cover" />
        {priceTag && (
          <div className="absolute -top-3 left-4">
            <span className="inline-block bg-primary text-black font-semibold px-3 py-1 rounded-full shadow">
              {priceTag}
            </span>
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
        <p className="text-white/60 text-sm mb-4">📍 {location}</p>
        <div className="flex items-center gap-4 text-white/80 text-sm">
          <span>🛏️ {beds} Beds</span>
          <span>🛁 {baths} Baths</span>
          <span>◻️ {areaSqft} sqft</span>
        </div>
      </div>
    </div>
  );
}


