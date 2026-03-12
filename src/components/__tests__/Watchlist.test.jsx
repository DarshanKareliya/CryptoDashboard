import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import Watchlist from "../Watchlist";
import { AppContext } from "../../context/AppContext";

// Mock coin data to pass as props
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
    renderWatchlist(null); // Passing null for the user

    // Assert that the header is there
    expect(screen.getByText("Favourites")).toBeInTheDocument();
    
    // Assert the login prompt is displayed
    expect(screen.getByText("Login to view your Favourites.")).toBeInTheDocument();
  });

  it("renders empty state message when user is authenticated but has no favourites", () => {
    const mockUser = { id: 1, watch_list: [] };
    renderWatchlist(mockUser);

    expect(screen.getByText("Favourites")).toBeInTheDocument();
    expect(screen.getByText("No coins in Favourites.")).toBeInTheDocument();
  });

  it("renders favourite coins correctly when user has items in their watchlist", () => {
    const mockUser = { id: 1, watch_list: ["bitcoin", "ethereum"] };
    renderWatchlist(mockUser);

    // Verify Bitcoin renders correctly
    expect(screen.getByText("Bitcoin")).toBeInTheDocument();
    expect(screen.getByText("€50,000")).toBeInTheDocument(); // Checks locale string formatting
    expect(screen.getByAltText("Bitcoin")).toHaveAttribute("src", "bitcoin.png");

    // Verify Ethereum renders correctly
    expect(screen.getByText("Ethereum")).toBeInTheDocument();
    expect(screen.getByText("€3,000")).toBeInTheDocument();
    expect(screen.getByAltText("Ethereum")).toHaveAttribute("src", "ethereum.png");
  });

  it("handles missing coin data gracefully (displays loading state for unknown coins)", () => {
    // User has 'dogecoin' in watchlist, but we didn't provide it in mockCoins
    const mockUser = { id: 1, watch_list: ["dogecoin"] };
    renderWatchlist(mockUser);

    // Should render the raw ID as a fallback for the name
    expect(screen.getByText("dogecoin")).toBeInTheDocument();

    // Should display "Loading..." instead of crashing on current_price
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });
});