import React, { useContext, useState } from "react";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const CoinRow = ({ coin, onCoinClick }) => {
  const [isWatched, setIsWatched] = useState(false);
  const { user, toggleWatchlist } = useContext(AppContext);
  const navigate = useNavigate();
  const isInWatchlist = user?.watch_list?.includes(coin.id);

  return (
    <tr
      data-testid="coin-row"
      className="border-t border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
    >
      <td className="p-4 flex items-center gap-3">
        <img src={coin.image} className="w-6 h-6" alt="" />
        <button
          data-testid="coin-link"
          onClick={() => {
            navigate(`/coins/${coin.id}`);
          }}
          className="font-bold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-500 hover:underline transition-all"
        >
          {coin.name}
        </button>
      </td>
      <td
        data-testid="coin-price"
        className="p-4 text-right font-mono text-blue-600 dark:text-blue-400"
      >
        €{coin.current_price.toLocaleString()}
      </td>
      <td
        className={`p-4 text-sm font-bold ${
          coin.price_change_percentage_24h > 0
            ? "text-green-600 dark:text-green-500"
            : "text-red-600 dark:text-red-500"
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
        <p className="text-[8px] text-gray-500 dark:text-gray-400 mt-1">
          Live Trend
        </p>
      </td>
      <td className="p-4 text-center">
        <button
          data-testid="watchlist-btn"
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
                : "text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors"
            }
          />
        </button>
      </td>
    </tr>
  );
};

export default function MarketTable({ coins, onCoinClick }) {
   if (!coins)
    return (
      <div className="text-gray-900 dark:text-white p-4">Loading coins...</div>
    );
  const [currentPage, setCurrentPage] = useState(1);
  const coinsPerPage = 10;
  const indexOfLastCoin = currentPage * coinsPerPage;
  const indexOfFirstCoin = indexOfLastCoin - coinsPerPage;
  const currentCoins = coins.slice(indexOfFirstCoin, indexOfLastCoin);
  const totalPages = Math.ceil(coins.length / coinsPerPage);


  return (
    <>
      <div
        data-testid="market-table"
        className="bg-white dark:bg-[#1e293b] rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800 transition-colors shadow-sm"
      >
        <table className="w-full text-left">
          <thead className="bg-gray-100 dark:bg-gray-800 text-xs text-gray-600 dark:text-gray-400 uppercase transition-colors">
            <tr>
              <th className="p-4">Coin</th>
              <th className="p-4 text-right">Price (EUR)</th>
              <th className="p-4">24H Change</th>
              <th className="p-4 text-center">7D Trend</th>
              <th className="p-4 text-center">Watch</th>
            </tr>
          </thead>
          <tbody data-testid="market-table-body">
            {currentCoins.map((coin) => (
              <CoinRow key={coin.id} coin={coin} onCoinClick={onCoinClick} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-center gap-4 py-4 mt-2">
        <button
          data-testid="prev-page-btn"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((prev) => prev - 1)}
          className="p-2 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-white disabled:opacity-30 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>

        <span
          data-testid="page-indicator"
          className="text-sm font-medium text-gray-600 dark:text-gray-400"
        >
          Page{" "}
          <span className="text-gray-900 dark:text-white">{currentPage}</span>{" "}
          of {totalPages}
        </span>

        <button
          data-testid="next-page-btn"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((prev) => prev + 1)}
          className="p-2 rounded-lg bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-white disabled:opacity-30 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </>
  );
}
