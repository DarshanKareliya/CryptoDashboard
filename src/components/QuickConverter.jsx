import React, { useState } from 'react'
import { RefreshCw } from "lucide-react";

function QuickConverter() {

    const [amount, setAmount] = useState(1);
    
  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 shadow-sm">
        <h3 className="font-bold flex text-gray-500 dark:text-white items-center gap-2 mb-4">
          <RefreshCw size={18} className="text-green-500" /> Quick Converter
        </h3>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full p-2 mb-2 bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400 rounded-lg text-sm outline-none"
          placeholder="Amount in EUR"
        />
        <p className="text-[10px] text-gray-400">
          Convert your currency to EUR, USD etc. instantly.
        </p>
      </div>
  )
}

export default QuickConverter