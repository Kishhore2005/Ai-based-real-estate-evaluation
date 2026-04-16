import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Prediction from "./pages/Prediction";
import Footer from "./components/Footer";
import Chatbot from "./components/ChatBot";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import EmiCalculator from "./components/EmiCalculator";
import RoiAnalysis from "./components/RoiAnalysis";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-dark text-white flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/predict" element={<Prediction />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
              <Route path="/finance/roi-analysis" element={<RoiAnalysis />} />
            <Route path="/finance/emi-calculator" element={<EmiCalculator />} />
            
          </Routes>
        </main>
        <Footer />
        <Chatbot />
      </div>
    </Router>
  );
}