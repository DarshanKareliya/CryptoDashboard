export default function MarketTable({ coins }) {
  return (
    <div className="bg-slate-800 p-5 rounded-2xl">
      {coins.map((coin) => (
        <div key={coin.id} className="flex justify-between p-4 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <img src={coin.image} className="w-8 h-8" />
            <span className="font-bold">{coin.name}</span>
          </div>
          <span className="text-blue-400 font-mono">€{coin.current_price}</span>
        </div>
      ))}
    </div>
  );
}