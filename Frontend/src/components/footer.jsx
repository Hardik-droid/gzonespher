import React from "react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12 px-8 font-sans">
      <div className="flex justify-between items-start flex-wrap max-w-6xl mx-auto gap-10">
        {/* Left Section */}
        <div className="flex-1 min-w-60">
          <h3 className="text-2xl mb-2">Gaming</h3>
          <p className="text-sm mb-2">Your hub for gaming news and updates.</p>
          <div className="flex gap-4 mb-2 text-lg">
            <i className="fab fa-facebook-f hover:text-blue-400 cursor-pointer transition-colors"></i>
            <i className="fab fa-instagram hover:text-pink-400 cursor-pointer transition-colors"></i>
            <i className="fab fa-tiktok hover:text-red-400 cursor-pointer transition-colors"></i>
            <i className="fas fa-times hover:text-gray-400 cursor-pointer transition-colors"></i>
          </div>
          <p className="mt-2 text-xs text-gray-400">© 2025. All rights reserved.</p>
        </div>

        {/* Middle Section */}
        <div className="flex-1 min-w-60">
          <h4 className="text-base mb-2 font-bold">EVENTS</h4>
          <p className="text-sm my-1">+1234567890</p>
          <p className="text-sm my-1">contact@gzonesphere.com</p>
        </div>

        {/* Right Section */}
        <div className="flex-1 min-w-60">
          <h4 className="text-base mb-2 font-bold">SHOP</h4>
          <label htmlFor="email" className="text-sm block mb-1">
            Enter your email address
          </label>
          <input
            type="email"
            id="email"
            placeholder="Your email for updates"
            className="w-full p-2 rounded border-none mb-2 text-gray-900"
          />
          <button className="bg-gray-800 text-white py-2 px-5 rounded-full border-none cursor-pointer hover:bg-gray-700 transition-colors duration-300">
            Subscribe to our newsletter
          </button>
        </div>
      </div>
    </footer>
  );
}
