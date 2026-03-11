import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import Navbar from "../Navbar";
import { AppContext } from "../../context/AppContext";
import { MemoryRouter } from "react-router-dom";

describe("Navbar Component", () => {
  const mockLogin = jest.fn();
  const mockLogout = jest.fn();
  const mockSetDarkMode = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock browser prompts and alerts
    window.prompt = jest.fn();
    window.alert = jest.fn();
  });

  const renderNavbar = (contextOverrides = {}) => {
    const defaultContext = {
      darkMode: true,
      setDarkMode: mockSetDarkMode,
      user: null,
      login: mockLogin,
      logout: mockLogout,
      ...contextOverrides,
    };

    return render(
      <AppContext.Provider value={defaultContext}>
        <MemoryRouter>
          <Navbar />
        </MemoryRouter>
      </AppContext.Provider>
    );
  };

  it("renders correctly in the logged-out state", () => {
    renderNavbar();

    // App Title
    expect(screen.getByText("CryptoDash")).toBeInTheDocument();

    // Login button should be visible
    expect(screen.getByRole("button", { name: /login/i })).toBeInTheDocument();

    // User profile elements should NOT be visible
    expect(screen.queryByText(/logout/i)).not.toBeInTheDocument();
  });

  it("renders correctly in the logged-in state", () => {
    const mockUser = { name: "Alex Rivera", role: "Admin" };
    renderNavbar({ user: mockUser });

    // Login button should NOT be visible
    expect(screen.queryByRole("button", { name: /login/i })).not.toBeInTheDocument();

    // User info should be displayed
    expect(screen.getByText("Alex Rivera")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
    
    // Avatar initial (first letter of name)
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("toggles dark mode when the theme button is clicked", () => {
    renderNavbar({ darkMode: true });

    // The button containing the Sun/Moon icon
    const themeBtn = screen.getAllByRole("button")[0];
    
    fireEvent.click(themeBtn);

    expect(mockSetDarkMode).toHaveBeenCalledWith(false);
  });

  it("opens the user dropdown and calls logout when logout is clicked", () => {
    const mockUser = { name: "Alex Rivera", role: "Admin" };
    renderNavbar({ user: mockUser });

    // Click the user profile button to open the menu
    const profileBtn = screen.getByText("Alex Rivera").closest("button");
    fireEvent.click(profileBtn);

    // Logout button should now be visible
    const logoutBtn = screen.getByRole("button", { name: /logout/i });
    expect(logoutBtn).toBeInTheDocument();

    // Click logout
    fireEvent.click(logoutBtn);

    expect(mockLogout).toHaveBeenCalledTimes(1);
    
    // Dropdown should close after clicking logout
    expect(screen.queryByRole("button", { name: /logout/i })).not.toBeInTheDocument();
  });

  it("handles successful login flow via window.prompt", async () => {
    renderNavbar();

    // Mock prompt to return email then password
    window.prompt
      .mockReturnValueOnce("alex.rivera@example.com")
      .mockReturnValueOnce("Password123!");

    // Mock successful login response
    mockLogin.mockResolvedValue({ success: true });

    const loginBtn = screen.getByRole("button", { name: /login/i });
    fireEvent.click(loginBtn);

    // Verify prompts were called
    expect(window.prompt).toHaveBeenCalledTimes(2);

    // Verify login context function was called with prompt values
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("alex.rivera@example.com", "Password123!");
    });

    // Alert should not be called on success
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("displays an alert on failed login", async () => {
    renderNavbar();

    window.prompt
      .mockReturnValueOnce("wrong@example.com")
      .mockReturnValueOnce("wrongpass");

    // Mock failed login response
    mockLogin.mockResolvedValue({ success: false, message: "Invalid credentials" });

    const loginBtn = screen.getByRole("button", { name: /login/i });
    fireEvent.click(loginBtn);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("wrong@example.com", "wrongpass");
      expect(window.alert).toHaveBeenCalledWith("Invalid credentials");
    });
  });

  it("does not call login if the user cancels the prompts", async () => {
    renderNavbar();

    // Simulate user hitting "Cancel" on the first prompt
    window.prompt.mockReturnValueOnce(null);

    const loginBtn = screen.getByRole("button", { name: /login/i });
    fireEvent.click(loginBtn);

    // Login should not have been called
    expect(mockLogin).not.toHaveBeenCalled();
  });
});