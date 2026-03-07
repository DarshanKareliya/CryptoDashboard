import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { RefreshCw } from "lucide-react";

function QuickConverter({ coins }) {
  const fiatCurrencies = ["eur", "usd", "gbp", "inr", "jpy"];

  const [selectedCoin, setSelectedCoin] = useState(coins[0]?.id || "bitcoin");
  const [selectedCurrency, setSelectedCurrency] = useState("eur");

  // We keep track of which field the user is actually typing in
  const [lastChanged, setLastChanged] = useState("crypto");
  const [amount, setAmount] = useState(1); // The raw value from the active input
  const [coinPrice, setCoinPrice] = useState(null);

  // 1. Fetch price whenever coin or currency changes

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const res = await axios.get(
          `https://api.coingecko.com/api/v3/simple/price?ids=${selectedCoin}&vs_currencies=${selectedCurrency}`,
        );
        const price = res.data[selectedCoin][selectedCurrency];
        setCoinPrice(price);
      } catch (err) {
        console.error("Price fetch error:", err);
      }
    };
    fetchPrice();
  }, []);

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const res = await axios.get(
          `https://api.coingecko.com/api/v3/simple/price?ids=${selectedCoin}&vs_currencies=${selectedCurrency}`,
        );
        const price = res.data[selectedCoin][selectedCurrency];
        setCoinPrice(price);
      } catch (err) {
        console.error("Price fetch error:", err);
      }
    };
    fetchPrice();
  }, [selectedCoin, selectedCurrency]);

  // 2. Logic to calculate values instantly
  // This ensures that when coinPrice or selections change, the UI updates immediately
  const getValues = useCallback(() => {
    if (!coinPrice) return { crypto: amount, fiat: "" };

    if (lastChanged === "crypto") {
      return {
        crypto: amount,
        fiat: (amount * coinPrice).toFixed(2),
      };
    } else {
      return {
        crypto: (amount / coinPrice).toFixed(8),
        fiat: amount,
      };
    }
  }, [amount, coinPrice, lastChanged]);

  const { crypto, fiat } = getValues();

  // ... inside your QuickConverter component

  // 3. Updated Event Handlers
  const handleCryptoInput = (e) => {
    setLastChanged("crypto");
    setAmount(e.target.value);
  };

  const handleCryptoCoinChange = (e) => {
    const newCoin = e.target.value;

    // Fix: If we were editing fiat, convert the current fiat value
    // to the crypto equivalent of the NEW coin before switching modes
    if (lastChanged === "fiat" && coinPrice) {
      const currentFiatValue = amount;
      // We need the new price to do this perfectly, but for instant UI response,
      // we reset the "source" to crypto so the calculation stays consistent.
      setAmount(crypto);
    }

    setSelectedCoin(newCoin);
    setLastChanged("crypto"); // Keep focus on crypto side
  };

  const handleFiatInput = (e) => {
    setLastChanged("fiat");
    setAmount(e.target.value);
  };

  const handleFiatCurrencyChange = (e) => {
    const newCurrency = e.target.value;

    // Fix: If we were editing crypto, lock in the current crypto
    // value before the currency price changes
    if (lastChanged === "crypto") {
      setAmount(crypto);
    }

    setSelectedCurrency(newCurrency);
    setLastChanged("fiat");
  };

  // ... rest of component

  return (
    <div className="p-6 bg-[#1e293b] rounded-2xl border border-gray-800 shadow-sm max-w-md">
      <h3 className="font-bold flex text-white items-center gap-2 mb-4">
        <RefreshCw size={18} className="text-green-500" />
        Quick Converter
      </h3>

      <div className="space-y-4">
        {/* Crypto Section */}
        <div className="bg-[#0f172a] rounded-xl p-4 border border-gray-700">
          <label className="text-xs text-gray-400">Crypto</label>
          <div className="flex gap-2 mt-2">
            <input
              type="number"
              value={crypto}
              onChange={handleCryptoInput}
              placeholder="0.00"
              className="w-1/2 p-3 rounded-lg bg-[#1e293b] text-white border border-gray-700 focus:outline-none focus:border-green-500"
            />
            <select
              value={selectedCoin}
              onChange={(e) => handleCryptoCoinChange(e)}
              className="w-1/2 p-3 rounded-lg bg-[#1e293b] text-white border border-gray-700 cursor-pointer"
            >
              {coins.map((coin) => (
                <option key={coin.id} value={coin.id}>
                  {coin.name} ({coin.symbol.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Currency Section */}
        <div className="bg-[#0f172a] rounded-xl p-4 border border-gray-700">
          <label className="text-xs text-gray-400">Currency</label>
          <div className="flex gap-2 mt-2">
            <input
              type="number"
              value={fiat}
              onChange={handleFiatInput}
              placeholder="0.00"
              className="w-1/2 p-3 rounded-lg bg-[#1e293b] text-white border border-gray-700 focus:outline-none focus:border-green-500"
            />
            <select
              value={selectedCurrency}
              onChange={(e) => handleFiatCurrencyChange(e)}
              className="w-1/2 p-3 rounded-lg bg-[#1e293b] text-white border border-gray-700 cursor-pointer"
            >
              {fiatCurrencies.map((cur) => (
                <option key={cur} value={cur}>
                  {cur.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        {coinPrice && (
          <div className="flex justify-between items-center px-1">
            <p className="text-xs text-gray-400">
              1 {coins.find((c) => c.id === selectedCoin)?.symbol.toUpperCase()}{" "}
              ={" "}
              <span className="text-green-400">
                {coinPrice.toLocaleString()} {selectedCurrency.toUpperCase()}
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default QuickConverter;
