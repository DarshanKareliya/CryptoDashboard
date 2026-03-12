import React, { useEffect, useState, useContext } from "react";
import { Star } from "lucide-react";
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
  const { user, toggleWatchlist, darkMode } = useContext(AppContext);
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
    return (
<<<<<<< HEAD
      <div className="text-gray-900 dark:text-white p-10">
=======
      <div data-testid="loading-state" className="text-gray-900 dark:text-white p-10">
>>>>>>> df346885f902e1b96cbaa1e6620594631e2490d7
        Updating Charts for {id}...
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f172a] p-8 text-gray-900 dark:text-white transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        <button
          data-testid="back-button"
          onClick={() => navigate("/")}
          data-testid="back-to-market-btn"
          className="mb-8 text-blue-600 dark:text-blue-500 hover:underline"
        >
          ← Back to Market
        </button>
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="bg-white dark:bg-[#1e293b] p-6 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Price Trend</h3>
              <div className="flex gap-2 bg-gray-100 dark:bg-[#0f172a] p-1 rounded-xl transition-colors">
                {[
                  { label: "1D", value: "1" },
                  { label: "7D", value: "7" },
                  { label: "1M", value: "30" },
                ].map((btn) => (
                  <button
                    key={btn.value}
                    data-testid={`range-btn-${btn.label}`}
                    onClick={() => setDays(btn.value)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      days === btn.value
                        ? "bg-blue-500 text-white"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="h-75" data-testid="chart-container">
              <Line
                data={chartData}
                options={{
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: {
                      grid: { display: false },
                      ticks: {
                        maxTicksLimit: 8,
                        color: darkMode ? "#9ca3af" : "#6b7280",
                      },
                    },
                    y: {
                      grid: {
                        color: darkMode
                          ? "rgba(255, 255, 255, 0.05)"
                          : "rgba(0, 0, 0, 0.05)",
                      },
                      ticks: { color: darkMode ? "#9ca3af" : "#6b7280" },
                    },
                  },
                }}
              />
            </div>
          </div>

          <div className="bg-white dark:bg-[#1e293b] rounded-3xl p-8 border border-gray-200 dark:border-gray-700 shadow-xl transition-colors">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <img
                  src={coin.image.large}
                  className="w-16 h-16"
                  alt={coin.name}
                  data-testid="coin-image"
                />
                <div>
                  <h2 data-testid="coin-name" className="text-3xl font-bold">
                    {coin.name}
                  </h2>
                  <p data-testid="coin-symbol" className="text-gray-500 dark:text-gray-400 uppercase font-mono">
                    {coin.symbol}
                  </p>
                </div>
              </div>
              <button
                data-testid="watchlist-btn"
                onClick={() =>
                  user
                    ? toggleWatchlist(id)
                    : alert("Please login to add to watchlist!")
                }
                className="p-3 rounded-2xl bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-all"
              >
                <Star
                  size={24}
                  data-testid="star-icon"
                  className={
                    isFavorite
                      ? "fill-yellow-400 text-yellow-400"
                      : "text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300"
                  }
                />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gray-50 dark:bg-[#0f172a] p-4 rounded-2xl transition-colors border border-transparent dark:border-gray-800">
                <p className="text-xs text-gray-500 uppercase">Current Price</p>
<<<<<<< HEAD
                <p
                  data-testid="coin-details-price"
                  className="text-xl font-bold text-gray-900 dark:text-white"
                >
=======
                <p data-testid="current-price" className="text-xl font-bold text-gray-900 dark:text-white">
>>>>>>> df346885f902e1b96cbaa1e6620594631e2490d7
                  €{coin.market_data.current_price.eur.toLocaleString()}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-[#0f172a] p-4 rounded-2xl transition-colors border border-transparent dark:border-gray-800">
                <p className="text-xs text-gray-500 uppercase">
                  Market Cap Rank
                </p>
<<<<<<< HEAD
                <p
                  data-testid="coin-rank"
                  className="text-xl font-bold text-gray-900 dark:text-white"
                >
=======
                <p data-testid="market-cap-rank" className="text-xl font-bold text-gray-900 dark:text-white">
>>>>>>> df346885f902e1b96cbaa1e6620594631e2490d7
                  #{coin.market_cap_rank}
                </p>
              </div>
              <div className="bg-gray-50 dark:bg-[#0f172a] p-4 rounded-2xl col-span-1 md:col-span-2 transition-colors border border-transparent dark:border-gray-800">
                <p className="text-xs text-gray-500 uppercase">Description</p>
                <p
                  data-testid="coin-description"
                  className="text-gray-700 dark:text-gray-400 text-sm mt-2 leading-relaxed"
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
