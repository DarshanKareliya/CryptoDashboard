import React, { useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Bell, Trash2 } from "lucide-react";
import Popup from "./Popup";
import { AppContext } from "../context/AppContext";

export default function Alert({ coins }) {
  const { user } = useContext(AppContext);

  const fiatCurrencies = ["eur", "usd", "gbp", "inr", "jpy"];

  const availableCoins = useMemo(() => {
    if (!coins || coins.length === 0) return [];
    return coins.map((coin) => ({
      id: coin.id || "",
      name: coin.name || "Unknown",
      symbol: coin.symbol?.toUpperCase() || "",
    }));
  }, [coins]);

  const [selectedCoin, setSelectedCoin] = useState("bitcoin");
  const [selectedCurrency, setSelectedCurrency] = useState("eur");
  const [targetPrice, setTargetPrice] = useState("");
  const [condition, setCondition] = useState("above");

  const [alerts, setAlerts] = useState([]);
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  useEffect(() => {
    if (coins && coins.length > 0 && !selectedCoin) {
      setSelectedCoin(coins[0].id);
    }
  }, [coins]);

  const saveAlertsToUser = async (updatedAlerts) => {
    if (!user) return;

    try {
      await axios.patch(`http://localhost:3001/users/${user.id}`, {
        alerts: updatedAlerts,
      });
      setAlerts(updatedAlerts);
    } catch (error) {
      console.error("Failed to save alerts:", error);
    }
  };

  const handleCreateAlert = async () => {
    if (!user) {
      alert("Please login to create alerts");
      return;
    }

    if (!targetPrice || Number(targetPrice) <= 0) {
      alert("Please enter a valid target price");
      return;
    }

    const coinData = coins.find((coin) => coin.id === selectedCoin);

    const newAlert = {
      id: Date.now().toString(),
      userId: user.id,
      coinId: selectedCoin,
      coinName: coinData?.name || selectedCoin,
      coinSymbol: coinData?.symbol?.toUpperCase() || "",
      currency: selectedCurrency,
      targetPrice: Number(targetPrice),
      condition,
      triggered: false,
    };

    const updatedAlerts = [...alerts, newAlert];
    await saveAlertsToUser(updatedAlerts);
    setTargetPrice("");
  };

  const handleDeleteAlert = async (id) => {
    const updatedAlerts = alerts.filter((alert) => alert.id !== id);
    await saveAlertsToUser(updatedAlerts);
  };

  useEffect(() => {
    if (alerts.length === 0) return;

    const checkAlerts = async () => {
      for (const alert of alerts) {
        if (alert.triggered) continue;

        try {
          const res = await axios.get(
            `https://api.coingecko.com/api/v3/simple/price?ids=${alert.coinId}&vs_currencies=${alert.currency}`
          );

          const currentPrice = res.data[alert.coinId]?.[alert.currency];
          if (currentPrice == null) continue;

          const shouldTrigger =
            alert.condition === "above"
              ? currentPrice >= alert.targetPrice
              : currentPrice <= alert.targetPrice;

          if (shouldTrigger) {
            setPopupMessage(
              `${alert.coinName} (${
                alert.coinSymbol
              }) is now ${currentPrice} ${alert.currency.toUpperCase()}, which is ${
                alert.condition
              } your target of ${
                alert.targetPrice
              } ${alert.currency.toUpperCase()}.`
            );
            setPopupOpen(true);

            const updatedAlerts = alerts.map((item) =>
              item.id === alert.id ? { ...item, triggered: true } : item
            );

            await saveAlertsToUser(updatedAlerts);
          }
        } catch (error) {
          console.error("Error checking alert:", error);
        }
      }
    };

    checkAlerts();
    const interval = setInterval(checkAlerts, 15000);

    return () => clearInterval(interval);
  }, [alerts]);

  if (!user) {
    return (
      <div className="p-6 bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm transition-colors">
        <h3 className="font-bold flex text-gray-900 dark:text-white items-center gap-2 mb-4 transition-colors">
          <Bell size={18} className="text-red-500 dark:text-red-400" />
          Price Alerts
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors">
          Login to create and manage alerts.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="p-6 bg-white dark:bg-[#1e293b] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm transition-colors">
        <h3 className="font-bold flex text-gray-900 dark:text-white items-center gap-2 mb-4 transition-colors">
          <Bell size={18} className="text-red-500 dark:text-red-400" />
          Price Alerts
        </h3>

        <div className="space-y-3">
          <select
            data-testid="alert-coin-select"
            value={selectedCoin}
            onChange={(e) => setSelectedCoin(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-50 dark:bg-[#0f172a] text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-red-500 dark:focus:border-red-500 transition-colors"
          >
            {availableCoins.map((coin) => (
              <option key={coin.id} value={coin.id}>
                {coin.name} ({coin.symbol})
              </option>
            ))}
          </select>

          <select
            data-testid="alert-currency-select"
            value={selectedCurrency}
            onChange={(e) => setSelectedCurrency(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-50 dark:bg-[#0f172a] text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-red-500 dark:focus:border-red-500 transition-colors"
          >
            {fiatCurrencies.map((cur) => (
              <option key={cur} value={cur}>
                {cur.toUpperCase()}
              </option>
            ))}
          </select>

          <input
            data-testid="alert-price-input"
            type="number"
            value={targetPrice}
            onChange={(e) => setTargetPrice(e.target.value)}
            placeholder="Enter target price"
            className="w-full p-3 rounded-lg bg-gray-50 dark:bg-[#0f172a] text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-red-500 dark:focus:border-red-500 transition-colors"
          />

          <select
            data-testid="alert-condition-select"
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="w-full p-3 rounded-lg bg-gray-50 dark:bg-[#0f172a] text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 focus:outline-none focus:border-red-500 dark:focus:border-red-500 transition-colors"
          >
            <option value="above">Above</option>
            <option value="below">Below</option>
          </select>

          <button
            data-testid="create-alert-btn"
            type="button"
            onClick={handleCreateAlert}
            className="w-full bg-red-500 hover:bg-red-600 text-white font-bold py-3 rounded-lg transition"
          >
            Create Alert
          </button>
        </div>

        <div data-testid="active-alerts-list" className="mt-6 space-y-2">
          {alerts.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors">
              No alerts created yet.
            </p>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                data-testid={`alert-item-${alert.coinId}`}
                className="bg-gray-50 dark:bg-[#0f172a] border border-gray-200 dark:border-gray-700 rounded-lg p-3 flex justify-between items-center transition-colors"
              >
                <div className="text-xs text-gray-700 dark:text-gray-300 transition-colors">
                  <p className="font-bold text-gray-900 dark:text-white">
                    {alert.coinName} ({alert.coinSymbol})
                  </p>
                  <p>
                    {alert.condition === "above" ? "Above" : "Below"}{" "}
                    {alert.targetPrice} {alert.currency.toUpperCase()}
                  </p>
                  {alert.triggered && (
                    <p className="text-red-500 dark:text-red-400 mt-1 font-semibold">
                      Triggered
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteAlert(alert.id)}
                  className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <Popup
        isOpen={popupOpen}
        message={popupMessage}
        onClose={() => setPopupOpen(false)}
      />
    </>
  );
}
