import React,{ useContext }  from 'react';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { AppContext } from '../context/AppContext';
import MarketTable from './MarketTable';

export default function Dashboard({ coins }) {

  const { user } = useContext(AppContext);
  if (!coins || coins.length === 0) return null;

  // 1. Prepare Data for Market Dominance (Top 5 coins by Market Cap)
  const top5MarketCap = coins.slice(0, 5).map(coin => ({
    name: coin.name,
    value: coin.market_cap,
    symbol: coin.symbol.toUpperCase()
  }));
  const pieColors = ['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899'];

  // 2. Prepare Data for Top Gainers (Sort by 24h percentage change)
  const topGainers = [...coins]
    .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
    .slice(0, 5)
    .map(coin => ({
      name: coin.symbol.toUpperCase(),
      change: parseFloat(coin.price_change_percentage_24h?.toFixed(2) || 0)
    }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border dark:border-gray-700 shadow-sm">
        <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Top 5 Market Dominance</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={top5MarketCap}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {top5MarketCap.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
              <RechartsTooltip 
                formatter={(value) => `€${value.toLocaleString()}`}
                contentStyle={{ borderRadius: '8px', backgroundColor: '#1e293b', color: '#fff', border: 'none' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
          {top5MarketCap.map((coin, i) => (
            <div key={coin.symbol} className="flex items-center gap-1">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: pieColors[i] }}></span>
              {coin.symbol}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border dark:border-gray-700 shadow-sm">
        <h2 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Top Gainers (24h %)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topGainers} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(val) => `${val}%`} />
              <RechartsTooltip 
                cursor={{ fill: '#374151', opacity: 0.1 }}
                contentStyle={{ borderRadius: '8px', backgroundColor: '#1e293b', color: '#fff', border: 'none' }}
                formatter={(value) => [`${value}%`, '24h Change']}
              />
              <Bar dataKey="change" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <MarketTable coins={coins}/>

      

    </div>
  );
}