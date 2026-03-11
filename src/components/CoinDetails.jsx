import React, { useEffect, useState, useContext } from "react";
import { X, Star } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function CoinDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleWatchlist } = useContext(AppContext);
  const [coin, setCoin] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [days, setDays] = useState("7");
  const isFavorite = user?.watch_list?.includes(id);

  useEffect(() => {
    const fetchCoinData = async () => {
      try {
        const response = await axios.get(
          `https://api.coingecko.com/api/v3/coins/${id}`
        );
        setCoin(response.data);
        const chartRes = await axios.get(
          `https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=eur&days=${days}`
        );
        setChartData({
          labels: chartRes.data.prices.map((price) => {
            let date = new Date(price[0]);
            return days === "1"
              ? date.toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : date.toLocaleDateString();
          }),
          datasets: [
            {
              label: `Price (Last ${days} Days)`,
              data: chartRes.data.prices.map((price) => price[1]),
              borderColor: "#3b82f6",
              backgroundColor: "rgba(59, 130, 246, 0.1)",
              fill: true,
              tension: 0.2,
              pointRadius: 0, // Makes line cleaner
            },
          ],
        });
      } catch (error) {
        console.error("Error fetching coin details:", error);
      }
    };
    fetchCoinData();
  }, [id, days]);

  if (!coin || !chartData)
    return <div className="text-white p-10">Updating Charts for {id}...</div>;

  return (
    <div className="min-h-screen bg-[#0f172a] p-8 text-white">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate("/")}
          className="mb-8 text-blue-500 hover:underline"
        >
          ← Back to Market
        </button>
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="bg-[#1e293b] p-6 rounded-3xl border border-gray-800 shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Price Trend</h3>
              <div className="flex gap-2 bg-[#0f172a] p-1 rounded-xl">
                {[
                  { label: "1D", value: "1" },
                  { label: "7D", value: "7" },
                  { label: "1M", value: "30" },
                ].map((btn) => (
                  <button
                    key={btn.value}
                    onClick={() => setDays(btn.value)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      days === btn.value
                        ? "bg-blue-500 text-white"
                        : "text-gray-400 hover:text-white"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-75">
              <Line
                data={chartData}
                options={{
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: {
                      grid: { display: false },
                      ticks: { maxTicksLimit: 8 },
                    },
                    y: { grid: { color: "rgba(255, 255, 255, 0.05)" } },
                  },
                }}
              />
            </div>
          </div>

          <div className="bg-[#1e293b] rounded-3xl p-8 border border-gray-700 shadow-2xl">
            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center gap-4">
                <img
                  src={coin.image.large}
                  className="w-16 h-16"
                  alt={coin.name}
                />
                <div>
                  <h2 className="text-3xl font-bold">{coin.name}</h2>
                  <p className="text-gray-400 uppercase font-mono">
                    {coin.symbol}
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  user
                    ? toggleWatchlist(id)
                    : alert("Please login to add to watchlist!")
                }
                className="p-3 rounded-2xl bg-[#0f172a] border border-gray-700 hover:border-blue-500 transition-all"
              >
                <Star
                  size={24}
                  className={
                    isFavorite
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-500"
                  }
                />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#0f172a] p-4 rounded-2xl">
                <p className="text-xs text-gray-500 uppercase">Current Price</p>
                <p className="text-xl font-bold">
                  €{coin.market_data.current_price.eur.toLocaleString()}
                </p>
              </div>
              <div className="bg-[#0f172a] p-4 rounded-2xl">
                <p className="text-xs text-gray-500 uppercase">
                  Market Cap Rank
                </p>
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
    </div>
  );
}
