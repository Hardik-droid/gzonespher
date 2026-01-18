import React from "react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

// Navbar component
export default function Navbar() {
  // Hook to get current URL path
  const location = useLocation();

  // State to handle mobile menu toggle
  const [isOpen, setIsOpen] = useState(false);

  // Navigation link data
  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/games", label: "Games" },
    { path: "/Gameposts", label: "Gameposts" },
    { path: "/community", label: "Community" },
    { path: "/login", label: "Login" },
  ];

  return (
    // Main navbar container: fixed at top with z-index, white background, border, and custom font
    <nav className="sticky top-0 left-0 w-full z-50 bg-white border-b border-gray-200 font-roboto">
      {/* Wrapper with max width and horizontal/vertical padding */}
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-2">
        <div className="flex items-center gap-1 text-black font-bold text-2xl">
          <a href="/" className="flex justifiy-center items-center">
            <img src="/nlogo.png" alt="Logo" className="h-15 w-auto object-contain" />
            <span>GzoneSphere</span>
          </a>
        </div>
        <div
          className="lg:hidden flex flex-col gap-1 cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        >
          {/* Three lines representing the hamburger icon */}
          <span className="w-6 h-0.5 bg-black"></span>
          <span className="w-6 h-0.5 bg-black"></span>
          <span className="w-6 h-0.5 bg-black"></span>
        </div>

        {/* Navigation Links (shown inline on large screens, collapsible on mobile) */}
        <ul
          className={`${
            isOpen ? "max-h-[500px]" : "max-h-0" // Expand or collapse menu on mobile
          } lg:max-h-none transition-all duration-300 overflow-hidden 
          lg:flex lg:items-center lg:gap-6 absolute lg:static right-0 top-full 
          w-full lg:w-auto bg-white border-t lg:border-none flex-col lg:flex-row text-center`}
        >
          {/* Mapping each nav link into a list item */}
          {navLinks.map(({ path, label }) => (
            <li
              key={path}
              className={`px-4 py-3 lg:p-0 ${
                location.pathname === path
                  ? "font-medium relative after:absolute after:bottom-[-2px] after:left-0 after:h-[2px] after:w-full after:bg-black" // Underline for active link
                  : ""
              }`}
            >
              {/* Link to corresponding route */}
              <Link
                to={path}
                className="text-black text-base hover:text-black transition-colors duration-200"
                onClick={() => setIsOpen(false)} // Close menu on click (mobile)
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
