
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import CoinDetails from "../CoinDetails";
import { AppContext } from "../../context/AppContext";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";


jest.mock("axios");


const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ id: "bitcoin" }),
  useNavigate: () => mockNavigate,
}));


jest.mock("react-chartjs-2", () => ({
  Line: () => <div data-testid="mock-line-chart">Chart Rendered</div>,
}));

const mockCoinData = {
  id: "bitcoin",
  name: "Bitcoin",
  symbol: "btc",
  image: { large: "http://image.url" },
  market_cap_rank: 1,
  market_data: {
    current_price: { eur: 50000 },
  },
  description: { en: "Bitcoin is a cryptocurrency. It is digital money." },
};

const mockChartData = {
  prices: [
    [1672531200000, 40000],
    [1672617600000, 42000],
  ],
};

describe("CoinDetails Component", () => {
  const mockToggleWatchlist = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    window.alert = jest.fn();
    
  
    axios.get.mockImplementation((url) => {
      if (url.includes("/market_chart")) {
        return Promise.resolve({ data: mockChartData });
      }
      return Promise.resolve({ data: mockCoinData });
    });
  });

  const renderComponent = (user = null) => {
    return render(
      <AppContext.Provider
        value={{ user, toggleWatchlist: mockToggleWatchlist, darkMode: true }}
      >
        <MemoryRouter>
          <CoinDetails />
        </MemoryRouter>
      </AppContext.Provider>
    );
  };

  it("renders loading state initially while fetching data", () => {
    renderComponent();
    expect(screen.getByTestId("loading-state")).toHaveTextContent(
      "Updating Charts for bitcoin..."
    );
  });

  it("fetches and renders coin details and chart correctly", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.queryByTestId("loading-state")).not.toBeInTheDocument();
    });

    
    expect(screen.getByTestId("coin-name")).toHaveTextContent("Bitcoin");
    expect(screen.getByTestId("coin-symbol")).toHaveTextContent("btc");
    expect(screen.getByTestId("current-price")).toHaveTextContent("€50,000");
    expect(screen.getByTestId("market-cap-rank")).toHaveTextContent("#1");
    expect(screen.getByTestId("coin-description")).toHaveTextContent(
      "Bitcoin is a cryptocurrency."
    );
    
   
    expect(screen.getByTestId("coin-image")).toHaveAttribute("src", "http://image.url");

   
    expect(screen.getByTestId("chart-container")).toBeInTheDocument();
    expect(screen.getByTestId("mock-line-chart")).toBeInTheDocument();
    
    
    expect(axios.get).toHaveBeenCalledTimes(2);
    expect(axios.get).toHaveBeenCalledWith("https://api.coingecko.com/api/v3/coins/bitcoin");
  });

  it("calls navigate when back button is clicked", async () => {
    renderComponent();
    await waitFor(() => screen.getByTestId("back-button"));

    fireEvent.click(screen.getByTestId("back-button"));
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("renders all time range buttons and changes chart time range when clicked", async () => {
    renderComponent();
    await waitFor(() => screen.getByTestId("range-btn-1M"));


    expect(screen.getByTestId("range-btn-1D")).toBeInTheDocument();
    expect(screen.getByTestId("range-btn-7D")).toBeInTheDocument();
    expect(screen.getByTestId("range-btn-1M")).toBeInTheDocument();

    
    fireEvent.click(screen.getByTestId("range-btn-1M"));

   
    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith(
        "https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=eur&days=30"
      );
    });
  });

  it("handles watchlist addition when user is authenticated", async () => {
    const user = { id: 1, watch_list: [] };
    renderComponent(user);

    await waitFor(() => screen.getByTestId("watchlist-btn"));

    const watchBtn = screen.getByTestId("watchlist-btn");
    fireEvent.click(watchBtn);

    expect(mockToggleWatchlist).toHaveBeenCalledWith("bitcoin");
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("alerts user to login when clicking watchlist while unauthenticated", async () => {
    renderComponent(null); // No user

    await waitFor(() => screen.getByTestId("watchlist-btn"));

    const watchBtn = screen.getByTestId("watchlist-btn");
    fireEvent.click(watchBtn);

    expect(mockToggleWatchlist).not.toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith("Please login to add to watchlist!");
  });

  it("displays filled star if coin is already in watchlist", async () => {
    const user = { id: 1, watch_list: ["bitcoin"] };
    renderComponent(user);

    await waitFor(() => screen.getByTestId("star-icon"));

    const starIcon = screen.getByTestId("star-icon");
    expect(starIcon).toHaveClass("fill-yellow-400");
  });

  it("handles API errors gracefully", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    axios.get.mockRejectedValue(new Error("Network Error"));

    renderComponent();

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        "Error fetching coin details:",
        expect.any(Error)
      );
    });

    consoleSpy.mockRestore();
  });
});