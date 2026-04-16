import React, { useState } from "react";
import logo from "../assets/react.svg";

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      alert("Subscribed to Real Estate AI!");
      setEmail(""); // Clear the input after subscription
    }
  };

  return (
    <footer className="mt-16 border-t border-white/10 bg-accent">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-sm text-white/70">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="w-9 h-9 text-white bg-dark p-1 rounded ring-1 ring-white/10" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-10.5Z" />
            </svg>
            <span className="text-white/90 text-lg font-semibold">Real Estate <span className="text-primary">AI</span></span>
          </div>
          <p className="mt-4">AI-powered real estate platform to help you find, evaluate, and finance your dream home.</p>
          <div className="mt-4 flex items-center gap-3 text-xl">
            <a href="#" aria-label="twitter" className="hover:text-primary">🐦</a>
            <a href="#" aria-label="facebook" className="hover:text-primary">📘</a>
            <a href="#" aria-label="linkedin" className="hover:text-primary">💼</a>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h4 className="text-white font-semibold mb-3">Navigation</h4>
          <ul className="space-y-2">
            <li><a href="/" className="hover:text-primary">Home</a></li>
            <li><a href="/dashboard" className="hover:text-primary">Dashboard</a></li>
            <li><a href="/predict" className="hover:text-primary">AI Prediction</a></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h4 className="text-white font-semibold mb-3">Resources</h4>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-primary">Terms of Service</a></li>
            <li><a href="#" className="hover:text-primary">Support</a></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="text-white font-semibold mb-3">Stay Updated</h4>
          <p>Subscribe to get the latest listings and updates.</p>
          <div className="mt-4 flex items-center gap-2">
            <input 
              type="email" 
              placeholder="Your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-dark text-white placeholder-white/40 ring-1 ring-white/10 focus:outline-none focus:ring-primary/60" 
            />
            <button 
              onClick={handleSubscribe}
              className="px-4 py-2 rounded-lg bg-primary text-black font-semibold hover:brightness-95"
            >
              Subscribe
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>© {new Date().getFullYear()} Real Estate AI. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-primary">Status</a>
            <a href="#" className="hover:text-primary">Cookies</a>
            <a href="#" className="hover:text-primary">Contact</a>
          </div>
        </div>
      </div>
    </footer>
  );
}