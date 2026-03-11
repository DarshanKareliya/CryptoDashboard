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
  const { user } = useContext(AppContext);

  if (!coins || coins.length === 0)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-blue-400 font-bold tracking-widest uppercase">
          Syncing Terminal...
        </div>
      </div>
    );

  // Data for Guest Charts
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

  return (
    <div className="max-w-400 mx-auto space-y-8 pb-20 px-6">
      {!user && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
          <div className="bg-[#1e293b]/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/5 shadow-2xl">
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
                  <RechartsTooltip
                    contentStyle={{
                      borderRadius: "16px",
                      backgroundColor: "#0f172a",
                      border: "none",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-[#1e293b]/40 backdrop-blur-md p-8 rounded-[2.5rem] border border-white/5 shadow-2xl">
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
                    tick={{ fill: "#4b5563", fontSize: 12 }}
                  />
                  <Bar dataKey="change" fill="#3b82f6" radius={[8, 8, 0, 0]} />
                  <RechartsTooltip
                    cursor={{ fill: "transparent" }}
                    contentStyle={{
                      borderRadius: "16px",
                      backgroundColor: "#0f172a",
                      border: "none",
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/*  MARKET TABLE */}
        <div className="w-full lg:w-[70%] space-y-6">
          <div className="flex items-center gap-3 px-2">
            {/* <LayoutDashboard size={22} className="text-blue-500" /> */}
            <h2 className="text-2xl font-black text-white tracking-tight uppercase italic">
              Market-Table
            </h2>
          </div>
          <div className="bg-[#1e293b]/20 rounded-[3rem] border border-white/5 p-6 shadow-2xl backdrop-blur-sm overflow-hidden">
            <MarketTable coins={coins} />
          </div>
        </div>

        {/*SIDEBAR (Favorites + Converter) */}
        <div className="w-full lg:w-[30%] space-y-6">
          {/* FAVORITES  */}
          <div className="bg-[#1e293b]/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/5 shadow-xl">
            <div className="flex items-center gap-3 mb-6">
              <Star size={20} className="text-yellow-400 fill-yellow-400" />
              <h3 className="font-bold text-white text-md uppercase">
                Watchlist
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
                      className="flex items-center justify-between p-4 bg-[#0f172a]/60 rounded-2xl border border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={coin.image}
                          className="w-6 h-6 rounded-full"
                          alt=""
                        />
                        <span className="font-bold text-xs text-white uppercase">
                          {coin.symbol}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-black ${
                          coin.price_change_percentage_24h > 0
                            ? "text-green-400"
                            : "text-red-400"
                        }`}
                      >
                        {coin.price_change_percentage_24h?.toFixed(1)}%
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* QUICK CONVERTER */}
          <div className="bg-[#0f172a] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
              <Zap size={20} className="text-blue-400 fill-blue-400/20" />
              <h3 className="font-bold text-white text-md uppercase">
                Quick Swap
              </h3>
            </div>
            <QuickConverter coins={coins} />
          </div>
        </div>
      </div>

      {/* --- 3. PRICE ALERTS  --- */}
      <div className="w-full bg-[#1e293b]/40 backdrop-blur-md p-6 rounded-xl border border-white/5 shadow-lg mt-4">
        <div className="flex items-center gap-2 mb-4">
          <Bell size={18} className="text-red-400" />
          <h3 className="font-black text-white text-2xl uppercase tracking-wider">
            Active Alerts
          </h3>
        </div>
        <div className="w-full">
          <PriceAlerts coins={coins} />
        </div>
      </div>
    </div>
  );
}
