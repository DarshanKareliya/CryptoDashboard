import React, { useEffect, useState } from "react";
import axios from "axios";
import { RefreshCw } from "lucide-react";

function QuickConverter({ coins }) {
  const fiatCurrencies = ["eur", "usd", "gbp", "inr", "jpy"];

  const [selectedCoin, setSelectedCoin] = useState("bitcoin");
  const [selectedCurrency, setSelectedCurrency] = useState("eur");

  const [lastChanged, setLastChanged] = useState("crypto");

  const [cryptoAmount, setCryptoAmount] = useState("1");
  const [fiatAmount, setFiatAmount] = useState("");

  const [coinPrice, setCoinPrice] = useState(null);

  useEffect(() => {
    const fetchPrice = async () => {
      try {
        const res = await axios.get(
          `https://api.coingecko.com/api/v3/simple/price?ids=${selectedCoin}&vs_currencies=${selectedCurrency}`
        );

        const price = res.data[selectedCoin]?.[selectedCurrency];
        setCoinPrice(price);

        if (!price) return;

        if (lastChanged === "crypto") {
          const value = parseFloat(cryptoAmount) || 0;
          setFiatAmount((value * price).toFixed(2));
        } else {
          const value = parseFloat(fiatAmount) || 0;
          setCryptoAmount((value / price).toFixed(8));
        }
      } catch (err) {
        console.error("Price fetch error:", err);
      }
    };

    if (selectedCoin && selectedCurrency) {
      fetchPrice();
    }
  }, [selectedCoin, selectedCurrency]);

  const handleCryptoInput = (e) => {
    const value = e.target.value;
    setLastChanged("crypto");
    setCryptoAmount(value);

    if (coinPrice) {
      const numericValue = parseFloat(value) || 0;
      setFiatAmount((numericValue * coinPrice).toFixed(2));
    }
  };

  const handleFiatInput = (e) => {
    const value = e.target.value;
    setLastChanged("fiat");
    setFiatAmount(value);

    if (coinPrice) {
      const numericValue = parseFloat(value) || 0;
      setCryptoAmount((numericValue / coinPrice).toFixed(8));
    }
  };

  const handleCoinChange = (e) => {
    setSelectedCoin(e.target.value);
  };

  const handleCurrencyChange = (e) => {
    setSelectedCurrency(e.target.value);
  };

  return (
    <div
      data-testid="converter-component"
      className="p-6 bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm max-w-md transition-colors"
    >
      <h3 className="font-bold flex text-gray-900 dark:text-white items-center gap-2 mb-4 transition-colors">
        <RefreshCw size={18} className="text-green-600 dark:text-green-500" />
        Quick Converter
      </h3>

      <div className="space-y-4">
        <div className="bg-gray-50 dark:bg-[#0f172a] rounded-xl p-4 border border-gray-200 dark:border-gray-700 transition-colors">
          <label className="text-xs text-gray-600 dark:text-gray-400">
            Crypto
          </label>
          <div className="flex gap-2 mt-2">
            <input
              data-testid="crypto-input"
              type="number"
              value={cryptoAmount}
              onChange={handleCryptoInput}
              placeholder="0.00"
              className="w-1/2 p-3 rounded-lg bg-white dark:bg-[#1e293b] text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-green-500 dark:focus:border-green-500 transition-colors"
            />
            <select
              data-testid="crypto-select"
              value={selectedCoin}
              onChange={handleCoinChange}
              className="w-1/2 p-3 rounded-lg bg-white dark:bg-[#1e293b] text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 cursor-pointer transition-colors"
            >
              {coins.map((coin) => (
                <option key={coin.id} value={coin.id}>
                  {coin.name} ({coin.symbol.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-[#0f172a] rounded-xl p-4 border border-gray-200 dark:border-gray-700 transition-colors">
          <label className="text-xs text-gray-600 dark:text-gray-400">
            Currency
          </label>
          <div className="flex gap-2 mt-2">
            <input
              data-testid="fiat-input"
              type="number"
              value={fiatAmount}
              onChange={handleFiatInput}
              placeholder="0.00"
              className="w-1/2 p-3 rounded-lg bg-white dark:bg-[#1e293b] text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-green-500 dark:focus:border-green-500 transition-colors"
            />
            <select
              data-testid="fiat-select"
              value={selectedCurrency}
              onChange={handleCurrencyChange}
              className="w-1/2 p-3 rounded-lg bg-white dark:bg-[#1e293b] text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 cursor-pointer transition-colors"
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
          <div
            data-testid="conversion-result"
            className="flex justify-between items-center px-1"
          >
            <p className="text-xs text-gray-600 dark:text-gray-400 transition-colors">
              1 {coins.find((c) => c.id === selectedCoin)?.symbol.toUpperCase()}{" "}
              ={" "}
              <span className="text-green-600 dark:text-green-400 font-medium">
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
