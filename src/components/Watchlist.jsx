import React, { useContext } from "react";
import { Bell } from "lucide-react";
import { AppContext } from "../context/AppContext";

export default function Watchlist({ coins }) {
  const { user } = useContext(AppContext);

  const watchlist = user?.watch_list || [];

  if (!user) {
    return (
      <div className="p-6 bg-[#1e293b] rounded-2xl border border-gray-800 shadow-sm">
        <h3 className="font-bold flex text-white items-center gap-2 mb-4">
          <Bell size={18} className="text-yellow-500" /> Favourites
        </h3>
        <p
          data-testid="guest-watchlist-msg"
          className="text-[12px] text-gray-500"
        >
          Login to view your Favourites.
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="watchlist-container"
      className="p-6 bg-[#1e293b] rounded-2xl border border-gray-800 shadow-sm"
    >
      <h3 className="font-bold flex text-white items-center gap-2 mb-4">
        <Bell size={18} className="text-yellow-500" /> Favourites
      </h3>

      <div className="space-y-2 text-gray-300">
        {watchlist.length > 0 ? (
          watchlist.map((coinId) => {
            const coinData = coins.find((coin) => coin.id === coinId);

            return (
              <div
                data-testid={`watchlist-item-${coinId}`}
                key={coinId}
                className="flex justify-between items-center p-2 bg-[#0f172a] rounded-lg text-xs"
              >
                <div className="flex items-center gap-2">
                  {coinData?.image && (
                    <img
                      src={coinData.image}
                      alt={coinData.name}
                      className="w-4 h-4"
                    />
                  )}
                  <span className="capitalize font-bold">
                    {coinData?.name || coinId}
                  </span>
                </div>

                <span className="text-blue-400 font-semibold">
                  {coinData
                    ? `€${coinData.current_price.toLocaleString()}`
                    : "Loading..."}
                </span>
              </div>
            );
          })
        ) : (
          <p
            data-testid="empty-watchlist-msg"
            className="text-[12px] text-gray-500"
          >
            No coins in Favourites.
          </p>
        )}
      </div>
    </div>
  );
}
