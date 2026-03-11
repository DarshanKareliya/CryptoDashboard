
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Dashboard from "../Dashboard";
import { AppContext } from "../../context/AppContext";

// Mock Child Components
jest.mock("../MarketTable", () => () => <div data-testid="market-table-mock">Market Table Mock</div>);
jest.mock("../QuickConverter", () => () => <div data-testid="quick-converter-mock">Quick Converter Mock</div>);
jest.mock("../Alert", () => () => <div data-testid="price-alerts-mock">Price Alerts Mock</div>);

// Mock Recharts ResponsiveContainer to prevent layout calculation errors in JSDOM
jest.mock("recharts", () => {
  const OriginalRecharts = jest.requireActual("recharts");
  return {
    ...OriginalRecharts,
    ResponsiveContainer: ({ children }) => (
      <div data-testid="responsive-container-mock" style={{ width: '100%', height: '200px' }}>
        {children}
      </div>
    ),
  };
});

const mockCoins = [
  {
    id: "bitcoin",
    name: "Bitcoin",
    symbol: "btc",
    market_cap: 800000000000,
    price_change_percentage_24h: 5.4,
    image: "bitcoin.png",
  },
  {
    id: "ethereum",
    name: "Ethereum",
    symbol: "eth",
    market_cap: 400000000000,
    price_change_percentage_24h: -2.1,
    image: "ethereum.png",
  },
  {
    id: "tether",
    name: "Tether",
    symbol: "usdt",
    market_cap: 80000000000,
    price_change_percentage_24h: 0.01,
    image: "tether.png",
  },
];

describe("Dashboard Component", () => {
  const renderDashboard = (user = null, coins = mockCoins) => {
    return render(
      <AppContext.Provider value={{ user, darkMode: true }}>
        <Dashboard coins={coins} />
      </AppContext.Provider>
    );
  };

  it("renders the syncing/loading state when coins array is null or empty", () => {
    renderDashboard(null, []);
    expect(screen.getByText("Syncing Terminal...")).toBeInTheDocument();

    const { unmount } = renderDashboard(null, null);
    expect(screen.getAllByText("Syncing Terminal...").length).toBeGreaterThan(0);
    unmount();
  });

  it("renders charts and unauthenticated prompts when user is logged out", () => {
    renderDashboard(null, mockCoins);

    expect(screen.getByText("Market Dominance")).toBeInTheDocument();
    expect(screen.getByText("Top Gainers (24h)")).toBeInTheDocument();

    expect(screen.getAllByTestId("responsive-container-mock").length).toBe(2);

    expect(screen.getByText("Login to track favorites.")).toBeInTheDocument();

    expect(screen.getByTestId("market-table-mock")).toBeInTheDocument();
    expect(screen.getByTestId("quick-converter-mock")).toBeInTheDocument();
    expect(screen.getByTestId("price-alerts-mock")).toBeInTheDocument();
  });

  it("hides charts and shows empty state when user is logged in but has no favorites", () => {
    const mockUser = { id: 1, watch_list: [] };
    renderDashboard(mockUser, mockCoins);

    expect(screen.queryByText("Market Dominance")).not.toBeInTheDocument();
    expect(screen.queryByText("Top Gainers (24h)")).not.toBeInTheDocument();

    expect(screen.getByText("No items starred.")).toBeInTheDocument();
  });

  it("renders favorite coins when user is logged in and has items in watchlist", () => {
    const mockUser = { id: 1, watch_list: ["bitcoin", "ethereum"] };
    renderDashboard(mockUser, mockCoins);

    expect(screen.queryByText("No items starred.")).not.toBeInTheDocument();

    expect(screen.getByText(/btc/i)).toBeInTheDocument();
    expect(screen.getByText(/eth/i)).toBeInTheDocument();
    
    expect(screen.queryByText(/usdt/i)).not.toBeInTheDocument();

    const btcPercentage = screen.getByText(/5\.4%/i);
    expect(btcPercentage).toHaveClass("text-green-500");

    const ethPercentage = screen.getByText(/-2\.1%/i);
    expect(ethPercentage).toHaveClass("text-red-500");
  });
});