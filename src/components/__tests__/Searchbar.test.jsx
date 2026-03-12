
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BrowserRouter } from "react-router-dom";
import SearchBar from "../Searchbar";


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
    jest.useFakeTimers(); 
    
   
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve(mockCoinsResponse),
      })
    );
  });

  afterEach(() => {
    jest.useRealTimers(); 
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
    expect(screen.getByTestId("search-input")).toBeInTheDocument();
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
  });

  it("fetches and displays results after typing and debounce delay", async () => {
    renderComponent();
    const input = screen.getByTestId("search-input");

    
    fireEvent.change(input, { target: { value: "bit" } });

    
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument();

    
    act(() => {
      jest.advanceTimersByTime(500);
    });

   
    expect(global.fetch).toHaveBeenCalledWith("https://api.coingecko.com/api/v3/search?query=bit");

   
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
    fireEvent.change(screen.getByTestId("search-input"), {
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
    fireEvent.change(screen.getByTestId("search-input"), {
      target: { value: "bit" },
    });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => screen.getByText("Bitcoin"));

   
    fireEvent.click(screen.getByText("Bitcoin"));

   
    expect(mockNavigate).toHaveBeenCalledWith("/coins/bitcoin");

    expect(screen.getByTestId("search-input")).toHaveValue("");

    
    expect(screen.queryByText("Bitcoin")).not.toBeInTheDocument();
  });

  it("closes dropdown when clicking outside the component", async () => {
    renderComponent();
    fireEvent.change(screen.getByTestId("search-input"), {
      target: { value: "bit" },
    });

    act(() => {
      jest.advanceTimersByTime(500);
    });

    await waitFor(() => screen.getByText("Bitcoin"));

    fireEvent.mouseDown(document.body);

   
    expect(screen.queryByText("Bitcoin")).not.toBeInTheDocument();
  });

  it("re-opens dropdown when input is focused and results exist", async () => {
    renderComponent();
    const input = screen.getByTestId("search-input");

    
    fireEvent.change(input, { target: { value: "bit" } });
    act(() => jest.advanceTimersByTime(500));
    await waitFor(() => screen.getByText("Bitcoin"));

  
    fireEvent.mouseDown(document.body);
    expect(screen.queryByText("Bitcoin")).not.toBeInTheDocument();

   
    fireEvent.focus(input);
    expect(screen.getByText("Bitcoin")).toBeInTheDocument();
  });

  it("clears results and closes dropdown when input is emptied", async () => {
    renderComponent();
    const input = screen.getByTestId("search-input");

    fireEvent.change(input, { target: { value: "bit" } });
    act(() => jest.advanceTimersByTime(500));
    await waitFor(() => screen.getByText("Bitcoin"));

   
    fireEvent.change(input, { target: { value: "   " } }); 
    
  
    expect(screen.queryByText("Bitcoin")).not.toBeInTheDocument();
  });

  it("handles fetch errors gracefully", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch = jest.fn(() => Promise.reject(new Error("Network Error")));

    renderComponent();
    fireEvent.change(screen.getByTestId("search-input"), {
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