
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Watchlist from "../Watchlist";
import { AppContext } from "../../context/AppContext";


const mockCoins = [
  {
    id: "bitcoin",
    name: "Bitcoin",
    image: "bitcoin.png",
    current_price: 50000,
  },
  {
    id: "ethereum",
    name: "Ethereum",
    image: "ethereum.png",
    current_price: 3000,
  },
];

describe("Watchlist Component", () => {
  const renderWatchlist = (userContextValue) => {
    return render(
      <AppContext.Provider value={{ user: userContextValue }}>
        <Watchlist coins={mockCoins} />
      </AppContext.Provider>
    );
  };

  it("renders login prompt when user is not authenticated", () => {
    renderWatchlist(null); 
    
    
    expect(screen.getByTestId("guest-watchlist-msg")).toBeInTheDocument();
    expect(screen.getByTestId("guest-watchlist-msg")).toHaveTextContent("Login to view your Favourites.");
  });

  it("renders empty state message when user is authenticated but has no favourites", () => {
    const mockUser = { id: 1, watch_list: [] };
    renderWatchlist(mockUser);

    expect(screen.getByTestId("watchlist-container")).toBeInTheDocument();
    expect(screen.getByTestId("empty-watchlist-msg")).toBeInTheDocument();
    expect(screen.getByTestId("empty-watchlist-msg")).toHaveTextContent("No coins in Favourites.");
  });

  it("renders favourite coins correctly when user has items in their watchlist", () => {
    const mockUser = { id: 1, watch_list: ["bitcoin", "ethereum"] };
    renderWatchlist(mockUser);

   
    const btcItem = screen.getByTestId("watchlist-item-bitcoin");
    expect(btcItem).toBeInTheDocument();
    expect(btcItem).toHaveTextContent("Bitcoin");
    expect(btcItem).toHaveTextContent("€50,000"); 
    expect(screen.getByAltText("Bitcoin")).toHaveAttribute("src", "bitcoin.png");

    
    const ethItem = screen.getByTestId("watchlist-item-ethereum");
    expect(ethItem).toBeInTheDocument();
    expect(ethItem).toHaveTextContent("Ethereum");
    expect(ethItem).toHaveTextContent("€3,000");
    expect(screen.getByAltText("Ethereum")).toHaveAttribute("src", "ethereum.png");
  });

  it("handles missing coin data gracefully (displays loading state for unknown coins)", () => {
    
    const mockUser = { id: 1, watch_list: ["dogecoin"] };
    renderWatchlist(mockUser);

    const dogeItem = screen.getByTestId("watchlist-item-dogecoin");
    expect(dogeItem).toBeInTheDocument();

    
    expect(dogeItem).toHaveTextContent("dogecoin");
    expect(dogeItem).toHaveTextContent("Loading...");
  });
});