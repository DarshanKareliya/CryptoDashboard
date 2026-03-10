import React, { useContext, useState } from "react";
import { Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const CoinRow = ({ coin, onCoinClick }) => {
  const [isWatched, setIsWatched] = useState(false);
  const {user, toggleWatchlist}=useContext(AppContext)
  const navigate = useNavigate();
  const isInWatchlist = user?.watch_list?.includes(coin.id);

  return (
    <tr className="border-t border-gray-800 hover:bg-gray-800/50">
      <td className="p-4 flex items-center gap-3">
        <img src={coin.image} className="w-6 h-6" alt="" />
        <button
          onClick={() => {
            navigate(`/coins/${coin.id}`);
          }}
          className="font-bold hover:text-blue-500 hover:underline transition-all"
        >
          {coin.name}
        </button>
      </td>
      <td className="p-4 text-right font-mono text-blue-400">
        €{coin.current_price.toLocaleString()}
      </td>
      <td
        className={`p-4 text-sm font-bold ${
          coin.price_change_percentage_24h > 0
            ? "text-green-500"
            : "text-red-500"
        }`}
      >
        {coin.price_change_percentage_24h?.toFixed(2)}%
      </td>
      <td className="p-4 text-center">
        <div
          className={`h-1 w-16 mx-auto rounded-full ${
            coin.price_change_percentage_24h > 0 ? "bg-green-500" : "bg-red-500"
          }`}
        ></div>
        <p className="text-[8px] text-gray-500 mt-1">Live Trend</p>
      </td>
      <td className="p-4 text-center">
        <button 
          onClick={() => {
            if (user) {
              toggleWatchlist(coin.id);
            } else {
              alert("Please login to add to watchlist!");
            }
          }}
        >
          <Star
            size={18}
            className={
              isInWatchlist 
                ? "fill-yellow-400 text-yellow-400" 
                : "text-gray-500 hover:text-gray-300"
            }
          />
        </button>
      </td>
    </tr>
  );
};
export default function MarketTable({ coins, onCoinClick }) {
  if (!coins) return <div className="text-white p-4">Loading coins...</div>;
  return (
    <div className="bg-[#1e293b] rounded-2xl overflow-hidden border border-gray-800">
      <table className="w-full text-left">
        <thead className="bg-gray-800 text-xs text-gray-400 uppercase">
          <tr>
            <th className="p-4">Coin</th>
            <th className="p-4 text-right">Price (EUR)</th>
            <th className="p-4">24H Change</th>
            <th className="p-4 text-center">7D Trend</th>
            <th className="p-4 text-center">Watch</th>
          </tr>
        </thead>
        <tbody>
          {coins.map((coin) => (
            <CoinRow key={coin.id} coin={coin} onCoinClick={onCoinClick} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
