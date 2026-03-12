import React from "react";
import { X } from "lucide-react";

export default function Popup({ isOpen, message, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed top-6 right-6 z-50">
      <div className="bg-white dark:bg-[#1e293b] border border-red-500 shadow-lg rounded-xl p-4 w-80 transition-colors duration-300">
        <div className="flex justify-between items-start gap-3">
          <div>
            <h4 className="text-gray-900 dark:text-white font-bold mb-1 transition-colors">
              Price Alert
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 transition-colors">
              {message}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
            type="button"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}