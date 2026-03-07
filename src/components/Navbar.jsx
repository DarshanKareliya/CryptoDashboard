import React from "react";

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center mb-8 py-4">
      <h1 className="text-2xl font-bold text-blue-500 tracking-tighter">
        Crypto<span className="text-white">Dash</span>
      </h1>

      <button className="bg-blue-600 px-6 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition-all">
        Login
      </button>
    </nav>
  );
}
