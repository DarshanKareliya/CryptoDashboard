import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import MarketTable from "../MarketTable";
import { AppContext } from "../../context/AppContext";
import { MemoryRouter } from "react-router-dom";

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

// Create 12 mock coins to test pagination (10 per page)
const mockCoins = Array.from({ length: 12 }, (_, i) => ({
  id: `coin-${i + 1}`,
  name: `Test Coin ${i + 1}`,
  image: `image${i + 1}.png`,
  current_price: 50000 + i,
  price_change_percentage_24h: i % 2 === 0 ? 5.5 : -3.2, // Alternate positive/negative
}));

describe("MarketTable Component", () => {
  const mockToggleWatchlist = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    window.alert = jest.fn();
  });

  const renderTable = (userContext = null, coins = mockCoins) => {
    return render(
      <AppContext.Provider value={{ user: userContext, toggleWatchlist: mockToggleWatchlist }}>
        <MemoryRouter>
          <MarketTable coins={coins} />
        </MemoryRouter>
      </AppContext.Provider>
    );
  };

  it("renders a loading state if coins are not provided", () => {
    // Pass null instead of array
    renderTable(null, null);
    expect(screen.getByText("Loading coins...")).toBeInTheDocument();
  });

  it("renders the table headers and the first page of coins", () => {
    renderTable();

    // Headers
    expect(screen.getByText("Coin")).toBeInTheDocument();
    expect(screen.getByText("Price (EUR)")).toBeInTheDocument();
    
    // Should render exactly 10 rows (from our 12 mock coins)
    expect(screen.getByText("Test Coin 1")).toBeInTheDocument();
    expect(screen.getByText("Test Coin 10")).toBeInTheDocument();
    
    // Page 2 items should NOT be visible yet
    expect(screen.queryByText("Test Coin 11")).not.toBeInTheDocument();

    // Check pagination text
    expect(screen.getByText("1")).toBeInTheDocument(); // Current page
    expect(screen.getByText(/of 2/i)).toBeInTheDocument(); // Total pages
  });

  it("handles pagination correctly (Next and Previous buttons)", () => {
    renderTable();

    const buttons = screen.getAllByRole("button");
    const prevBtn = buttons[buttons.length - 2]; // Second to last button
    const nextBtn = buttons[buttons.length - 1]; // Last button

    // Prev button should be disabled on page 1
    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();

    // Go to Page 2
    fireEvent.click(nextBtn);

    // Page 1 items should be gone
    expect(screen.queryByText("Test Coin 1")).not.toBeInTheDocument();
    
    // Page 2 items should appear
    expect(screen.getByText("Test Coin 11")).toBeInTheDocument();
    expect(screen.getByText("Test Coin 12")).toBeInTheDocument();

    // Next button should now be disabled because we are on the last page
    expect(nextBtn).toBeDisabled();
    expect(prevBtn).not.toBeDisabled();

    // Go back to Page 1
    fireEvent.click(prevBtn);
    expect(screen.getByText("Test Coin 1")).toBeInTheDocument();
  });

  it("navigates to coin details page when a coin name is clicked", () => {
    renderTable();

    const coinLink = screen.getByText("Test Coin 1");
    fireEvent.click(coinLink);

    expect(mockNavigate).toHaveBeenCalledWith("/coins/coin-1");
  });

  it("calls toggleWatchlist when an authenticated user clicks the star icon", () => {
    const mockUser = { id: 1, watch_list: [] };
    renderTable(mockUser);

    // Grab the first row's star button (which is the second button in the row after the name)
    const starButtons = screen.getAllByRole("button").filter(btn => btn.querySelector('svg.lucide-star'));
    fireEvent.click(starButtons[0]);

    expect(mockToggleWatchlist).toHaveBeenCalledWith("coin-1");
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("alerts unauthenticated users to login when clicking the star icon", () => {
    renderTable(null); // No user

    const starButtons = screen.getAllByRole("button").filter(btn => btn.querySelector('svg.lucide-star'));
    fireEvent.click(starButtons[0]);

    expect(mockToggleWatchlist).not.toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith("Please login to add to watchlist!");
  });

  it("applies correct styling for positive and negative price changes", () => {
    renderTable();

    // Use getAllByText instead of getByText since multiple mock coins have the same percentage
    const positiveChanges = screen.getAllByText("5.50%");
    expect(positiveChanges[0]).toHaveClass("text-green-600");

    const negativeChanges = screen.getAllByText("-3.20%");
    expect(negativeChanges[0]).toHaveClass("text-red-600");
  });

  it("renders a filled star if the coin is in the user's watchlist", () => {
    // Put "coin-1" in the watchlist
    const mockUser = { id: 1, watch_list: ["coin-1"] };
    renderTable(mockUser);

    const starIcons = document.querySelectorAll('svg.lucide-star');
    
    // First coin is in watchlist, should have fill class
    expect(starIcons[0]).toHaveClass("fill-yellow-400");
    
    // Second coin is NOT in watchlist, should have gray outline class
    expect(starIcons[1]).toHaveClass("text-gray-400");
  });
});