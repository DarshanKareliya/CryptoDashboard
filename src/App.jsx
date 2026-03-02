import React, { useState, useEffect } from 'react';
import axios from 'axios';
import MarketTable from './components/MarketTable';

export default function App() {
  const [coins, setCoins] = useState([]);

  const [search, setSearch] = useState("");
  useEffect(() => {
    const getPrices = async () => {
      const response = await axios.get('https://api.coingecko.com/api/v3/coins/markets?vs_currency=eur');
      setCoins(response.data);
    };

    getPrices(); 
    setInterval(getPrices, 60000);
  }, []);
  const findCoins = coins.filter(coin =>
    coin.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-10 bg-slate-900 text-white min-h-screen">
      <input 
        type="text" 
        placeholder="Type a coin name..." 
        className="p-4 rounded-xl text-black w-full mb-10"
        onChange={(e) => setSearch(e.target.value)}
      />

      <MarketTable coins={findCoins} />
    </div>
  );
}