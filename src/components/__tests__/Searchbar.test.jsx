import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BrowserRouter } from "react-router-dom";
import SearchBar from "../Searchbar";

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

const mockCoinsResponse = {
  coins: [
    {
      id: "bitcoin",
      name: "Bitcoin",
      symbol: "BTC",
      thumb: "btc.png",
      market_cap_rank: 1,
    },
    {
      id: "ethereum",
      name: "Ethereum",
      symbol: "ETH",
      thumb: "eth.png",
      market_cap_rank: 2,
    },
  ],
};

describe("SearchBar Component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers(); // Intercept setTimeouts to control debounce
    
    // Mock global fetch
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve(mockCoinsResponse),
      })
    );
  });

  afterEach(() => {
    jest.useRealTimers(); // Restore real timers
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <SearchBar />
      </BrowserRouter>
    );
  };

  it("renders correctly with initial empty state", () => {
    renderComponent();
    expect(screen.getByPlaceholderText(/Search for a coin/i)).toBeInTheDocument();
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
  });

  it("fetches and displays results after typing and debounce delay", async () => {
    renderComponent();
    const input = screen.getByPlaceholderText(/Search for a coin/i);

    // Type into input
    fireEvent.change(input, { target: { value: "bit" } });

    // Loading should NOT show immediately because of debounce
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();

    // Fast-forward 500ms to trigger the debounce
    act(() => {
      jest.advanceTimersByTime(500);
    });

    // Verify fetch was called correctly
    expect(global.fetch).toHaveBeenCalledWith("https://api.coingecko.com/api/v3/search?query=bit");

    // Wait for state updates after fetch resolves
    await waitFor(() => {
      expect(screen.getByText("Bitcoin")).toBeInTheDocument();
      expect(screen.getByText("Ethereum")).toBeInTheDocument();
      expect(screen.getByText("Rank #1")).toBeInTheDocument();
    });
  });

  it("shows 'No coins found' when API returns empty array", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve({ coins: [] }),
      })
    );

    renderComponent();
    fireEvent.change(screen.getByPlaceholderText(/Search for a coin/i), {
      target: { value: "unknowncoin" },
    });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(screen.getByText("No coins found.")).toBeInTheDocument();
    });
  });

  it("navigates, clears query, and closes dropdown when a result is clicked", async () => {
    renderComponent();
    fireEvent.change(screen.getByPlaceholderText(/Search for a coin/i), {
      target: { value: "bit" },
    });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => screen.getByText("Bitcoin"));

    // Click on Bitcoin result
    fireEvent.click(screen.getByText("Bitcoin"));

    // Verify navigation
    expect(mockNavigate).toHaveBeenCalledWith("/coins/bitcoin");

    // Verify input was cleared
    expect(screen.getByPlaceholderText(/Search for a coin/i)).toHaveValue("");

    // Verify dropdown is closed
    expect(screen.queryByText("Bitcoin")).not.toBeInTheDocument();
  });

  it("closes dropdown when clicking outside the component", async () => {
    renderComponent();
    fireEvent.change(screen.getByPlaceholderText(/Search for a coin/i), {
      target: { value: "bit" },
    });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => screen.getByText("Bitcoin"));

    // Simulate clicking outside on the document body
    fireEvent.mouseDown(document.body);

    // Verify dropdown closes
    expect(screen.queryByText("Bitcoin")).not.toBeInTheDocument();
  });

  it("re-opens dropdown when input is focused and results exist", async () => {
    renderComponent();
    const input = screen.getByPlaceholderText(/Search for a coin/i);

    // 1. Fetch results
    fireEvent.change(input, { target: { value: "bit" } });
    act(() => jest.advanceTimersByTime(500));
    await waitFor(() => screen.getByText("Bitcoin"));

    // 2. Click outside to close
    fireEvent.mouseDown(document.body);
    expect(screen.queryByText("Bitcoin")).not.toBeInTheDocument();

    // 3. Focus input again to re-open
    fireEvent.focus(input);
    expect(screen.getByText("Bitcoin")).toBeInTheDocument();
  });

  it("clears results and closes dropdown when input is emptied", async () => {
    renderComponent();
    const input = screen.getByPlaceholderText(/Search for a coin/i);

    fireEvent.change(input, { target: { value: "bit" } });
    act(() => jest.advanceTimersByTime(500));
    await waitFor(() => screen.getByText("Bitcoin"));

    // Clear the input
    fireEvent.change(input, { target: { value: "   " } }); // Component trims whitespace
    
    // Verify dropdown is closed immediately and results cleared
    expect(screen.queryByText("Bitcoin")).not.toBeInTheDocument();
  });

  it("handles fetch errors gracefully", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch = jest.fn(() => Promise.reject(new Error("Network Error")));

    renderComponent();
    fireEvent.change(screen.getByPlaceholderText(/Search for a coin/i), {
      target: { value: "bit" },
    });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        "Error fetching search results:",
        expect.any(Error)
      );
    });

    consoleSpy.mockRestore();
  });
});