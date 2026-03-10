import React from 'react';
import { X } from 'lucide-react'; 

export default function CoinDetail({ coin, onClose }) {
  if (!coin) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-[#1e293b] w-full max-w-lg rounded-3xl p-8 border border-gray-700 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-white">
          <X size={24} />
        </button>

        <div className="flex items-center gap-4 mb-8">
          <img src={coin.image} className="w-16 h-16" alt={coin.name} />
          <div>
            <h2 className="text-3xl font-bold">{coin.name}</h2>
            <p className="text-gray-400 uppercase font-mono">{coin.symbol}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="bg-[#0f172a] p-4 rounded-2xl">
            <p className="text-xs text-gray-500 uppercase">Current Price</p>
            <p className="text-xl font-bold">€{coin.current_price.toLocaleString()}</p>
          </div>
          <div className="bg-[#0f172a] p-4 rounded-2xl">
            <p className="text-xs text-gray-500 uppercase">Market Cap Rank</p>
            <p className="text-xl font-bold">#{coin.market_cap_rank}</p>
          </div>
          <div className="bg-[#0f172a] p-4 rounded-2xl col-span-2">
            <p className="text-xs text-gray-500 uppercase">High 24h</p>
            <p className="text-xl font-bold text-green-500">€{coin.high_24h?.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </div>
  );
}