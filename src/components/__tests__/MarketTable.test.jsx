import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import MarketTable from "../MarketTable";
import { AppContext } from "../../context/AppContext";
import { MemoryRouter } from "react-router-dom";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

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
    renderTable(null, null);

    expect(screen.getByText("Loading coins...")).toBeInTheDocument();
  });

  it("renders the table headers and the first page of coins", () => {
    renderTable();

    expect(screen.getByTestId("market-table")).toBeInTheDocument();
    
    
    const coinLinks = screen.getAllByTestId("coin-link");
    expect(coinLinks).toHaveLength(10);
    expect(coinLinks[0]).toHaveTextContent("Test Coin 1");
    expect(coinLinks[9]).toHaveTextContent("Test Coin 10");
    
  
    expect(screen.queryByText("Test Coin 11")).not.toBeInTheDocument();

   
    expect(screen.getByTestId("page-indicator")).toHaveTextContent(/Page 1 of 2/i);
  });

  it("handles pagination correctly (Next and Previous buttons)", () => {
    renderTable();

    const prevBtn = screen.getByTestId("prev-page-btn");
    const nextBtn = screen.getByTestId("next-page-btn");

    expect(prevBtn).toBeDisabled();
    expect(nextBtn).not.toBeDisabled();

    
    fireEvent.click(nextBtn);

    const coinLinksNextPage = screen.getAllByTestId("coin-link");
    expect(coinLinksNextPage).toHaveLength(2);
    expect(coinLinksNextPage[0]).toHaveTextContent("Test Coin 11");
    expect(coinLinksNextPage[1]).toHaveTextContent("Test Coin 12");

    expect(nextBtn).toBeDisabled();
    expect(prevBtn).not.toBeDisabled();

    
    fireEvent.click(prevBtn);
    const coinLinksPrevPage = screen.getAllByTestId("coin-link");
    expect(coinLinksPrevPage[0]).toHaveTextContent("Test Coin 1");
  });

  it("navigates to coin details page when a coin name is clicked", () => {
    renderTable();

    const firstCoinLink = screen.getAllByTestId("coin-link")[0];
    fireEvent.click(firstCoinLink);

    expect(mockNavigate).toHaveBeenCalledWith("/coins/coin-1");
  });

  it("calls toggleWatchlist when an authenticated user clicks the star icon", () => {
    const mockUser = { id: 1, watch_list: [] };
    renderTable(mockUser);

    const starButtons = screen.getAllByTestId("watchlist-btn");
    fireEvent.click(starButtons[0]);

    expect(mockToggleWatchlist).toHaveBeenCalledWith("coin-1");
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("alerts unauthenticated users to login when clicking the star icon", () => {
    renderTable(null); 

    const starButtons = screen.getAllByTestId("watchlist-btn");
    fireEvent.click(starButtons[0]);

    expect(mockToggleWatchlist).not.toHaveBeenCalled();
    expect(window.alert).toHaveBeenCalledWith("Please login to add to watchlist!");
  });

  it("applies correct styling for positive and negative price changes", () => {
    renderTable();

    const rows = screen.getAllByTestId("coin-row");
    
    
    expect(rows[0]).toHaveTextContent("5.50%");
    expect(rows[0].innerHTML).toMatch(/text-green-600/);

    
    expect(rows[1]).toHaveTextContent("-3.20%");
    expect(rows[1].innerHTML).toMatch(/text-red-600/);
  });

  it("renders a filled star if the coin is in the user's watchlist", () => {
    const mockUser = { id: 1, watch_list: ["coin-1"] };
    renderTable(mockUser);

    const starButtons = screen.getAllByTestId("watchlist-btn");
    
  
    const firstStar = starButtons[0].querySelector("svg.lucide-star");
    expect(firstStar).toHaveClass("fill-yellow-400");
    
    const secondStar = starButtons[1].querySelector("svg.lucide-star");
    expect(secondStar).toHaveClass("text-gray-400");
  });
});