import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function CoinDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [coin, setCoin] = useState(null);
  useEffect(() => {
    const fetchCoinData = async () => {
      try {
        const response = await axios.get(
          `https://api.coingecko.com/api/v3/coins/${id}`
        );
        setCoin(response.data);
      } catch (error) {
        console.error("Error fetching coin details:", error);
      }
    };
    fetchCoinData();
  }, [id]);

  if (!coin)
    return <div className="text-white p-10">Loading Details for {id}...</div>;

  return (
    <div className="min-h-screen bg-[#0f172a] p-8 text-white">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate("/coins")}
          className="mb-8 text-blue-500 hover:underline"
        >
          ← Back to Market
        </button>

        <div className="bg-[#1e293b] rounded-3xl p-8 border border-gray-700 shadow-2xl">
          <div className="flex items-center gap-4 mb-8">
            <img src={coin.image.large} className="w-16 h-16" alt={coin.name} />
            <div>
              <h2 className="text-3xl font-bold">{coin.name}</h2>
              <p className="text-gray-400 uppercase font-mono">{coin.symbol}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#0f172a] p-4 rounded-2xl">
              <p className="text-xs text-gray-500 uppercase">Current Price</p>
              <p className="text-xl font-bold">
                €{coin.market_data.current_price.eur.toLocaleString()}
              </p>
            </div>
            <div className="bg-[#0f172a] p-4 rounded-2xl">
              <p className="text-xs text-gray-500 uppercase">Market Cap Rank</p>
              <p className="text-xl font-bold">#{coin.market_cap_rank}</p>
            </div>
            <div className="bg-[#0f172a] p-4 rounded-2xl col-span-1 md:col-span-2">
              <p className="text-xs text-gray-500 uppercase">Description</p>
              <p
                className="text-gray-400 text-sm mt-2"
                dangerouslySetInnerHTML={{
                  __html: coin.description.en.split(". ")[0] + ".",
                }}
              ></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
