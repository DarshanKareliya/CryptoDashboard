import React, { useState, useEffect } from "react";
import axios from "axios";
import MarketTable from "./components/MarketTable";
import Navbar from "./components/Navbar";
import SearchBar from "./components/Searchbar";

export default function App() {
  const [coins, setCoins] = useState([]);

  const [search, setSearch] = useState("");

  useEffect(() => {
    const getPrices = async () => {
      const response = await axios.get(
        "https://api.coingecko.com/api/v3/coins/markets?vs_currency=eur&order=market_cap_desc&per_page=50&sparkline=true&price_change_percentage=24h"
      );
      setCoins(response.data);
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
      <div className="max-w-4xl mx-auto">
        <Navbar/>
        <SearchBar/>

        {/* <input
          type="text"
          placeholder="Search by name..."
          className="w-full bg-[#1e293b] p-4 rounded-xl mb-8 outline-none ring-2 ring-blue-900 focus:ring-blue-500 text-white"
          onChange={(e) => setSearch(e.target.value)}
        /> */}

        <MarketTable coins={findCoins} />
      </div>
    </div>
  );
}
