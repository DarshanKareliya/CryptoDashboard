import React from 'react';

export default function MarketTable({ coins }) {
  return (
    <div className="bg-[#1e293b] rounded-2xl overflow-hidden border border-gray-800">
      <table className="w-full text-left">
        <thead className="bg-gray-800 text-xs text-gray-400 uppercase">
          <tr>
            <th className="p-4">Coin</th>
            <th className="p-4 text-right">Price (EUR)</th>
          </tr>
        </thead>
        <tbody>
          {coins.map((coin) => (
            <tr key={coin.id} className="border-t border-gray-800 hover:bg-gray-800/50">
              <td className="p-4 flex items-center gap-3">
                <img src={coin.image} className="w-6 h-6" alt="" />
                <span className="font-bold">{coin.name}</span>
              </td>
              <td className="p-4 text-right font-mono text-blue-400">
                €{coin.current_price.toLocaleString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}