import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import { HomeIcon, Squares2X2Icon, ChartBarIcon, ArrowRightOnRectangleIcon, UserPlusIcon, CurrencyDollarIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import logo from "../assets/react.svg";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState({ name: "", photo: "/default-avatar.jpg" });
  const [isFinanceOpen, setIsFinanceOpen] = useState(false);
  const dropdownRef = useRef(null);
  const timeoutRef = useRef(null);

  // Simulate login/signup effect
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setIsLoggedIn(true);
      setUser({ name: parsedUser.name, photo: parsedUser.photo || "/default-avatar.jpg" });
    }
  }, []);

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser({ name: "", photo: "/default-avatar.jpg" });
    localStorage.removeItem("user");
  };

  // Handle hover with delay for better UX
  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsFinanceOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsFinanceOpen(false);
    }, 200); // Small delay to allow moving to dropdown
  };

  return (
    <nav className="sticky top-0 z-40 py-3 backdrop-blur-sm bg-transparent supports-[backdrop-filter]:bg-transparent">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              <HomeIcon className="w-9 h-9 text-white bg-dark p-1 rounded ring-1 ring-white/10" />
            </motion.div>
            <span className="text-xl sm:text-2xl font-extrabold tracking-tight">
              <span className="text-white">Real Estate</span> <span className="text-primary">AI</span>
            </span>
          </Link>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="hidden md:flex items-center gap-6 text-sm"
        >
          {/* Home Link */}
          <motion.div className="relative">
            <NavLink 
              to="/" 
              className={({ isActive }) => `flex items-center gap-2 px-3 py-2 transition-all relative group/navlink ${isActive ? "text-primary" : "text-white hover:text-primary"}`}
            >
              <HomeIcon className="h-4 w-4" />
              <span className="font-semibold">Home</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover/navlink:w-full"></span>
              {({ isActive }) => isActive && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary"></span>
              )}
            </NavLink>
          </motion.div>

          {/* Dashboard Link */}
          <motion.div className="relative">
            <NavLink 
              to="/dashboard" 
              className={({ isActive }) => `flex items-center gap-2 px-3 py-2 transition-all relative group/navlink ${isActive ? "text-primary" : "text-white hover:text-primary"}`}
            >
              <Squares2X2Icon className="h-4 w-4" />
              <span className="font-semibold">Dashboard</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover/navlink:w-full"></span>
              {({ isActive }) => isActive && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary"></span>
              )}
            </NavLink>
          </motion.div>

          {/* AI Prediction Link */}
          <motion.div className="relative">
            <NavLink 
              to="/predict" 
              className={({ isActive }) => `flex items-center gap-2 px-3 py-2 transition-all relative group/navlink ${isActive ? "text-primary" : "text-white hover:text-primary"}`}
            >
              <ChartBarIcon className="h-4 w-4" />
              <span className="font-semibold">AI Prediction</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover/navlink:w-full"></span>
              {({ isActive }) => isActive && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary"></span>
              )}
            </NavLink>
          </motion.div>

          {/* Smart Finance Dropdown */}
          <motion.div 
            className="relative"
            ref={dropdownRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
          >
            <button className="flex items-center gap-2 px-3 py-2 text-white hover:text-primary transition-all relative group/navlink">
              <CurrencyDollarIcon className="h-4 w-4" />
              <span className="font-semibold">Smart Finance</span>
              <ChevronDownIcon className={`h-3 w-3 transition-transform duration-200 ${isFinanceOpen ? 'rotate-180' : ''}`} />
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover/navlink:w-full"></span>
            </button>

            {/* Dropdown Menu with gap bridge */}
            <AnimatePresence>
              {isFinanceOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="absolute top-full left-0 mt-0 w-48 bg-gray-900/95 backdrop-blur-md rounded-lg shadow-xl border border-gray-700 overflow-hidden"
                  onMouseEnter={handleMouseEnter}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    // This creates an invisible bridge between button and dropdown
                    marginTop: '4px', // Reduced gap
                  }}
                >
                  {/* Invisible bridge area */}
                  <div className="absolute -top-2 left-0 w-full h-2 bg-transparent" />
                  
                  <Link
                    to="/finance/roi-analysis"
                    className="flex items-center gap-3 px-4 py-3 text-white hover:bg-primary hover:text-black transition-all duration-200 group relative z-10"
                    onClick={() => setIsFinanceOpen(false)}
                  >
                    <div className="w-2 h-2 bg-primary rounded-full group-hover:bg-black transition-colors"></div>
                    <span className="font-medium">ROI/CMI Analysis</span>
                  </Link>
                  <Link
                    to="/finance/emi-calculator"
                    className="flex items-center gap-3 px-4 py-3 text-white hover:bg-primary hover:text-black transition-all duration-200 group relative z-10"
                    onClick={() => setIsFinanceOpen(false)}
                  >
                    <div className="w-2 h-2 bg-primary rounded-full group-hover:bg-black transition-colors"></div>
                    <span className="font-medium">EMI/Loan Calculator</span>
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex items-center gap-3"
        >
          {!isLoggedIn ? (
            <motion.div className="relative">
              <Link 
                to="/login" 
                className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-white hover:text-primary transition-all relative group/navlink"
              >
                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                <span className="font-semibold">Register</span>
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover/navlink:w-full"></span>
              </Link>
            </motion.div>
          ) : (
            <motion.div className="flex items-center gap-3">
              <img
                src={user.photo}
                alt="Profile"
                className="w-8 h-8 rounded-full ring-2 ring-white/50"
              />
              <span className="text-white font-semibold">{user.name || "User"}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-2 rounded-lg bg-red-500 text-white font-semibold hover:bg-red-600 transition-all"
              >
                Logout
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black/20 to-transparent" />
    </nav>
  );
}