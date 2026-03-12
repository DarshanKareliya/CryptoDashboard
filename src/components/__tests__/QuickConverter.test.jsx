import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import QuickConverter from "../QuickConverter";
import axios from "axios";

// Mock axios for API calls
jest.mock("axios");

const mockCoins = [
  { id: "bitcoin", name: "Bitcoin", symbol: "btc" },
  { id: "ethereum", name: "Ethereum", symbol: "eth" },
];

describe("QuickConverter Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock the axios response to return specific exchange rates
    axios.get.mockImplementation((url) => {
      if (url.includes("bitcoin") && url.includes("eur")) {
        return Promise.resolve({ data: { bitcoin: { eur: 50000 } } });
      } else if (url.includes("bitcoin") && url.includes("usd")) {
        return Promise.resolve({ data: { bitcoin: { usd: 55000 } } });
      } else if (url.includes("ethereum") && url.includes("eur")) {
        return Promise.resolve({ data: { ethereum: { eur: 3000 } } });
      }
      return Promise.resolve({ data: {} });
    });
  });

  it("renders correctly and calculates initial fiat value on load", async () => {
    render(<QuickConverter coins={mockCoins} />);

    expect(screen.getByText("Quick Converter")).toBeInTheDocument();
    
    // The initial crypto value is "1"
    const inputs = screen.getAllByRole("spinbutton");
    expect(inputs[0]).toHaveValue(1); 

    // Wait for the API call to resolve and update the fiat amount (1 BTC * 50000 EUR)
    await waitFor(() => {
      expect(inputs[1]).toHaveValue(50000);
      expect(screen.getByText(/1 BTC =/i)).toBeInTheDocument();
      expect(screen.getByText(/50,000 EUR/i)).toBeInTheDocument();
    });
  });

  it("updates the fiat amount correctly when the crypto amount changes", async () => {
    render(<QuickConverter coins={mockCoins} />);

    const inputs = screen.getAllByRole("spinbutton");
    const cryptoInput = inputs[0];

    // Wait for initial load
    await waitFor(() => expect(inputs[1]).toHaveValue(50000));

    // Change crypto amount to 2
    fireEvent.change(cryptoInput, { target: { value: "2" } });

    // Fiat should update to 100000
    expect(inputs[1]).toHaveValue(100000);
  });

  it("updates the crypto amount correctly when the fiat amount changes", async () => {
    render(<QuickConverter coins={mockCoins} />);

    const inputs = screen.getAllByRole("spinbutton");
    const fiatInput = inputs[1];

    // Wait for initial load
    await waitFor(() => expect(inputs[1]).toHaveValue(50000));

    // Change fiat amount to 25000
    fireEvent.change(fiatInput, { target: { value: "25000" } });

    // Crypto should update to 0.5
    expect(inputs[0]).toHaveValue(0.5);
  });

  it("refetches price and recalculates when the selected coin changes", async () => {
    render(<QuickConverter coins={mockCoins} />);

    // Wait for initial load (Bitcoin)
    await waitFor(() => expect(screen.getAllByRole("spinbutton")[1]).toHaveValue(50000));

    // Change the coin dropdown to Ethereum
    const selects = screen.getAllByRole("combobox");
    const coinSelect = selects[0];
    
    fireEvent.change(coinSelect, { target: { value: "ethereum" } });

    // Ensure the new API call was made
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("ids=ethereum"));
      // 1 ETH = 3000 EUR
      expect(screen.getAllByRole("spinbutton")[1]).toHaveValue(3000);
    });
  });

  it("refetches price and recalculates when the selected fiat currency changes", async () => {
    render(<QuickConverter coins={mockCoins} />);

    // Wait for initial load (EUR)
    await waitFor(() => expect(screen.getAllByRole("spinbutton")[1]).toHaveValue(50000));

    // Change the currency dropdown to USD
    const selects = screen.getAllByRole("combobox");
    const currencySelect = selects[1];
    
    fireEvent.change(currencySelect, { target: { value: "usd" } });

    // Ensure the new API call was made
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("vs_currencies=usd"));
      // 1 BTC = 55000 USD
      expect(screen.getAllByRole("spinbutton")[1]).toHaveValue(55000);
    });
  });

  it("handles API errors gracefully without crashing", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    axios.get.mockRejectedValueOnce(new Error("Network Error"));

    render(<QuickConverter coins={mockCoins} />);

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith("Price fetch error:", expect.any(Error));
    });

    consoleSpy.mockRestore();
  });
});