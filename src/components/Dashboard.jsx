import React, { useContext } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";
import {
  Star,
  LayoutDashboard,
  TrendingUp,
  Zap,
  Bell,
  Activity,
} from "lucide-react";
import { AppContext } from "../context/AppContext";
import MarketTable from "./MarketTable";
import QuickConverter from "./QuickConverter";
import PriceAlerts from "./Alert";

export default function Dashboard({ coins }) {
  const { user, darkMode } = useContext(AppContext);

  if (!coins || coins.length === 0)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-blue-600 dark:text-blue-400 font-bold tracking-widest uppercase">
          Syncing Terminal...
        </div>
      </div>
    );

  const top5MarketCap = coins.slice(0, 5).map((coin) => ({
    name: coin.name,
    value: coin.market_cap,
    symbol: coin.symbol.toUpperCase(),
  }));
  const pieColors = ["#3b82f6", "#6366f1", "#8b5cf6", "#a855f7", "#d946ef"];

  const topGainers = [...coins]
    .sort(
      (a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h
    )
    .slice(0, 5)
    .map((coin) => ({
      name: coin.symbol.toUpperCase(),
      change: parseFloat(coin.price_change_percentage_24h?.toFixed(2) || 0),
    }));

  const tooltipStyle = {
    borderRadius: "16px",
    backgroundColor: darkMode ? "#0f172a" : "#ffffff",
    color: darkMode ? "#ffffff" : "#000000",
    border: darkMode ? "none" : "1px solid #e5e7eb",
  };

  return (
    <div className="max-w-400 mx-auto space-y-8 pb-20 px-6">
      {!user && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
          <div className="bg-white dark:bg-[#1e293b]/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-gray-200 dark:border-white/5 shadow-xl transition-colors">
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-6 flex items-center gap-2">
              <TrendingUp size={16} /> Market Dominance
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%" minHeight={200}>
                <PieChart>
                  <Pie
                    data={top5MarketCap}
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {top5MarketCap.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={pieColors[index % pieColors.length]}
                      />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-[#1e293b]/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-gray-200 dark:border-white/5 shadow-xl transition-colors">
            <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest mb-6">
              Top Gainers (24h)
            </h3>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%" minHeight={200}>
                <BarChart data={topGainers}>
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#6b7280", fontSize: 12 }}
                  />
                  <Bar dataKey="change" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  <RechartsTooltip cursor={{ fill: "transparent" }} contentStyle={tooltipStyle} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="w-full lg:w-[70%] space-y-6">
          <div className="bg-white dark:bg-[#1e293b]/20 rounded-[3rem] border border-gray-200 dark:border-white/5 p-6 shadow-xl backdrop-blur-sm overflow-hidden transition-colors">
            <MarketTable coins={coins} />
          </div>
        </div>

        <div className="w-full lg:w-[30%] space-y-6">
          <div className="bg-white dark:bg-[#1e293b]/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-gray-200 dark:border-white/5 shadow-xl transition-colors">
            <div className="flex items-center gap-3 mb-6">
              <Star size={20} className="text-yellow-400 fill-yellow-400" />
              <h3 className="font-bold text-gray-900 dark:text-white text-md uppercase">
                Favorites
              </h3>
            </div>

            {!user ? (
              <p className="text-gray-500 text-xs italic">
                Login to track favorites.
              </p>
            ) : user.watch_list?.length === 0 ? (
              <p className="text-gray-500 text-xs italic">No items starred.</p>
            ) : (
              <div className="space-y-4 max-h-75 overflow-y-auto pr-2 custom-scrollbar">
                {coins
                  .filter((c) => user.watch_list?.includes(c.id))
                  .map((coin) => (
                    <div
                      key={coin.id}
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#0f172a]/60 rounded-2xl border border-gray-200 dark:border-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={coin.image}
                          className="w-6 h-6 rounded-full"
                          alt=""
                        />
                        <span className="font-bold text-xs text-gray-900 dark:text-white uppercase">
                          {coin.symbol}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-black ${coin.price_change_percentage_24h > 0
                            ? "text-green-500 dark:text-green-400"
                            : "text-red-500 dark:text-red-400"
                          }`}
                      >
                        {coin.price_change_percentage_24h?.toFixed(1)}%
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-[#0f172a] p-8 rounded-[2.5rem] border border-gray-200 dark:border-white/5 shadow-xl relative overflow-hidden transition-colors">
            <QuickConverter coins={coins} />
          </div>
        </div>
      </div>

      <div className="w-full bg-white dark:bg-[#1e293b]/40 backdrop-blur-md p-6 rounded-xl border border-gray-200 dark:border-white/5 shadow-lg mt-4 transition-colors">
        <div className="w-full">
          <PriceAlerts coins={coins} />
        </div>
      </div>
    </div>
  );
}