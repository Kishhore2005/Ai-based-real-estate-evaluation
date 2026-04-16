import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";

const Signup = () => {
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.password) {
      alert(`Account created for ${formData.name}`);
      // Simulate setting user data in localStorage
      const userData = { name: formData.name, photo: "/default-avatar.jpg" };
      localStorage.setItem("user", JSON.stringify(userData));
      navigate("/"); // Redirect to Home
      window.location.reload(); // Reload the page to update Navbar
    } else {
      alert("Please fill all fields");
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  const inputVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: (i) => ({
      opacity: 1,
      scale: 1,
      transition: { delay: i * 0.1, duration: 0.4, ease: "easeOut" },
    }),
    hover: { scale: 1.02, transition: { duration: 0.2 } },
    focus: { scale: 1.02, borderColor: "#FBBF24", transition: { duration: 0.2 } },
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        backgroundImage: `url('/background-image.jpg')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <motion.div
        className="max-w-4xl w-full bg-gradient-to-br from-gray-800 to-black rounded-3xl shadow-2xl p-6 md:p-8 border border-yellow-500/20 backdrop-blur-xl flex flex-col md:flex-row"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="md:w-1/2 p-4 flex items-center justify-center bg-yellow-400 rounded-l-3xl">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-black mb-4">Real Estate AI</h1>
            <p className="text-black text-lg">The best place to buy property using AI powered Predictions</p>
            <img src="/default-house.jpg" alt="House" className="mt-4 rounded-lg" />
          </div>
        </div>
        <div className="md:w-1/2 p-6 flex flex-col justify-center">
          <div className="flex items-center justify-center gap-3 mb-8">
            <motion.div
              className="bg-yellow-400 p-3 rounded-xl"
              variants={inputVariants}
              custom={0}
            >
              <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" />
              </svg>
            </motion.div>
            <motion.h2
              className="text-3xl font-bold text-yellow-400"
              variants={inputVariants}
              custom={1}
            >
              Create Account
            </motion.h2>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <motion.button
              type="button"
              className="bg-white text-black font-medium py-3 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 transition-all duration-300 shadow-md"
              variants={inputVariants}
              custom={2}
              whileHover="hover"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
              Continue with Google
            </motion.button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-600"></div>
              </div>
              <div className="relative flex justify-center text-gray-400">
                <span className="px-2 bg-black text-yellow-400">or</span>
              </div>
            </div>
            <motion.div variants={inputVariants} custom={3} whileHover="hover" whileFocus="focus">
              <label className="text-yellow-400 text-sm font-medium mb-2 block">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300 placeholder-gray-600"
              />
            </motion.div>
            <motion.div variants={inputVariants} custom={4} whileHover="hover" whileFocus="focus">
              <label className="text-yellow-400 text-sm font-medium mb-2 block">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300 placeholder-gray-600"
              />
            </motion.div>
            <motion.div variants={inputVariants} custom={5} whileHover="hover" whileFocus="focus">
              <label className="text-yellow-400 text-sm font-medium mb-2 block">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300 placeholder-gray-600"
              />
            </motion.div>
            <motion.button
              type="submit"
              className="bg-gradient-to-br from-yellow-400 to-yellow-500 text-black font-bold py-3 px-4 rounded-lg hover:from-yellow-300 hover:to-yellow-400 transition-all duration-300 shadow-lg hover:shadow-yellow-500/50"
              variants={inputVariants}
              custom={6}
              whileHover="hover"
              whileTap={{ scale: 0.98 }}
            >
              Sign Up
            </motion.button>
            <p className="text-center text-gray-400 text-sm">
              Already have an account? <Link to="/login" className="text-yellow-400 hover:underline">Login</Link>
            </p>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default Signup;