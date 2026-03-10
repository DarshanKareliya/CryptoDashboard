import React, { useState, useEffect } from "react";
import axios from "axios";
import MarketTable from "./components/MarketTable";
import AlertSidebar from "./components/AlertSidebar";
import Navbar from "./components/Navbar";
import SearchBar from "./components/Searchbar";
import CoinDetails from "./components/CoinDetails";
import { Route, Routes } from "react-router-dom";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [coins, setCoins] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCoin, setSelectedCoin] = useState(null);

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
    const interval = setInterval(getPrices, 120000);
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
        <SearchBar />
        <Routes>
          <Route path="/" element={<Dashboard coins={coins} />} />
          <Route path="/coins" element={<MarketTable coins={findCoins} />} />
          <Route
            path="/coins/:id"
            element={<CoinDetails coin={selectedCoin} />}
          />
        </Routes>
      </div>
      <div>
        <AlertSidebar coins={coins}/>
      </div>
    </div>
  );
}
