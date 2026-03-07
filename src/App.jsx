import React, { useState, useEffect } from "react";
import axios from "axios";
import MarketTable from "./components/MarketTable";
import AlertSidebar from "./components/AlertSidebar";
import Navbar from "./components/Navbar";

export default function App() {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const getPrices = async () => {
      try {
        const response = await axios.get(
          "https://api.coingecko.com/api/v3/coins/markets?vs_currency=eur&order=market_cap_desc&per_page=50&sparkline=true"
        );
        setCoins(response.data);
      } catch (error) {
        console.error("Failed to fetch coin prices:", error);
      }
    };

    getPrices();
    const interval = setInterval(getPrices, 60000);
    return () => clearInterval(interval);
  }, []);

  const findCoins = coins.filter(
    (coin) =>
      coin.name.toLowerCase().includes(search.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <Navbar />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h1 className="text-2xl font-bold mb-6 text-blue-500">Live Crypto</h1>

            <input
              type="text"
              placeholder="Search by name or symbol..."
              className="w-full bg-[#1e293b] p-4 rounded-xl mb-8 outline-none ring-2 ring-blue-900 focus:ring-blue-500 text-white"
              onChange={(e) => setSearch(e.target.value)}
            />

            <MarketTable coins={findCoins} />
          </div>

          <div>
            <AlertSidebar coins={coins} />
          </div>
        </div>
      </div>
    </div>
  );
}