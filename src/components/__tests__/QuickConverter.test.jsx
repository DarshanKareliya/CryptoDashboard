import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import QuickConverter from "../QuickConverter";
import axios from "axios";


jest.mock("axios");

const mockCoins = [
  { id: "bitcoin", name: "Bitcoin", symbol: "btc" },
  { id: "ethereum", name: "Ethereum", symbol: "eth" },
];

describe("QuickConverter Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
   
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

    expect(screen.getByTestId("converter-component")).toBeInTheDocument();
    
   
    const cryptoInput = screen.getByTestId("crypto-input");
    expect(cryptoInput).toHaveValue(1); 

    
    const fiatInput = screen.getByTestId("fiat-input");
    await waitFor(() => {
      expect(fiatInput).toHaveValue(50000);
      expect(screen.getByTestId("conversion-result")).toHaveTextContent(/1 BTC = 50,000 EUR/i);
    });
  });

  it("updates the fiat amount correctly when the crypto amount changes", async () => {
    render(<QuickConverter coins={mockCoins} />);

    const cryptoInput = screen.getByTestId("crypto-input");
    const fiatInput = screen.getByTestId("fiat-input");

    
    await waitFor(() => expect(fiatInput).toHaveValue(50000));

    
    fireEvent.change(cryptoInput, { target: { value: "2" } });

    
    expect(fiatInput).toHaveValue(100000);
  });

  it("updates the crypto amount correctly when the fiat amount changes", async () => {
    render(<QuickConverter coins={mockCoins} />);

    const cryptoInput = screen.getByTestId("crypto-input");
    const fiatInput = screen.getByTestId("fiat-input");

    
    await waitFor(() => expect(fiatInput).toHaveValue(50000));

    
    fireEvent.change(fiatInput, { target: { value: "25000" } });

    
    expect(cryptoInput).toHaveValue(0.5);
  });

  it("refetches price and recalculates when the selected coin changes", async () => {
    render(<QuickConverter coins={mockCoins} />);

    const fiatInput = screen.getByTestId("fiat-input");
    const coinSelect = screen.getByTestId("crypto-select");

   
    await waitFor(() => expect(fiatInput).toHaveValue(50000));

   
    fireEvent.change(coinSelect, { target: { value: "ethereum" } });

  
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("ids=ethereum"));
      expect(fiatInput).toHaveValue(3000);
      expect(screen.getByTestId("conversion-result")).toHaveTextContent(/1 ETH = 3,000 EUR/i);
    });
  });

  it("refetches price and recalculates when the selected fiat currency changes", async () => {
    render(<QuickConverter coins={mockCoins} />);

    const fiatInput = screen.getByTestId("fiat-input");
    const currencySelect = screen.getByTestId("fiat-select");

    
    await waitFor(() => expect(fiatInput).toHaveValue(50000));

  
    fireEvent.change(currencySelect, { target: { value: "usd" } });

   
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining("vs_currencies=usd"));
     
      expect(fiatInput).toHaveValue(55000);
      expect(screen.getByTestId("conversion-result")).toHaveTextContent(/1 BTC = 55,000 USD/i);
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