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

   
    expect(screen.getByText("CryptoDash")).toBeInTheDocument();

  
    expect(screen.getByTestId("navbar-login-btn")).toBeInTheDocument();

    
    expect(screen.queryByTestId("user-menu-btn")).not.toBeInTheDocument();
    expect(screen.queryByTestId("logout-btn")).not.toBeInTheDocument();
  });

  it("renders correctly in the logged-in state", () => {
    const mockUser = { name: "Alex Rivera", role: "Admin" };
    renderNavbar({ user: mockUser });

   
    expect(screen.queryByTestId("navbar-login-btn")).not.toBeInTheDocument();

   
    expect(screen.getByTestId("user-menu-btn")).toBeInTheDocument();

    
    expect(screen.getByText("Alex Rivera")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
    

    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("toggles dark mode when the theme button is clicked", () => {
    renderNavbar({ darkMode: true });


    const themeBtn = screen.getByTestId("theme-toggle");
    
    fireEvent.click(themeBtn);

    expect(mockSetDarkMode).toHaveBeenCalledWith(false);
  });

  it("opens the user dropdown and calls logout when logout is clicked", () => {
    const mockUser = { name: "Alex Rivera", role: "Admin" };
    renderNavbar({ user: mockUser });

    
    const profileBtn = screen.getByTestId("user-menu-btn");
    fireEvent.click(profileBtn);

   
    const logoutContainer = screen.getByTestId("logout-btn");
    expect(logoutContainer).toBeInTheDocument();


    const logoutBtn = logoutContainer.querySelector("button");
    fireEvent.click(logoutBtn);

    expect(mockLogout).toHaveBeenCalledTimes(1);
    
   
    expect(screen.queryByTestId("logout-btn")).not.toBeInTheDocument();
  });

  it("handles successful login flow via window.prompt", async () => {
    renderNavbar();

  
    window.prompt
      .mockReturnValueOnce("alex.rivera@example.com")
      .mockReturnValueOnce("Password123!");

   
    mockLogin.mockResolvedValue({ success: true });

    const loginBtn = screen.getByTestId("navbar-login-btn");
    fireEvent.click(loginBtn);

   
    expect(window.prompt).toHaveBeenCalledTimes(2);

   
    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("alex.rivera@example.com", "Password123!");
    });

  
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("displays an alert on failed login", async () => {
    renderNavbar();

    window.prompt
      .mockReturnValueOnce("wrong@example.com")
      .mockReturnValueOnce("wrongpass");

   
    mockLogin.mockResolvedValue({ success: false, message: "Invalid credentials" });

    const loginBtn = screen.getByTestId("navbar-login-btn");
    fireEvent.click(loginBtn);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith("wrong@example.com", "wrongpass");
      expect(window.alert).toHaveBeenCalledWith("Invalid credentials");
    });
  });

  it("does not call login if the user cancels the prompts", async () => {
    renderNavbar();

   
    window.prompt.mockReturnValueOnce(null);

    const loginBtn = screen.getByTestId("navbar-login-btn");
    fireEvent.click(loginBtn);

    
    expect(mockLogin).not.toHaveBeenCalled();
  });
});