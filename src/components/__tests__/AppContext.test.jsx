import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AppContext, AppProvider } from '../../context/AppContext';
import axios from 'axios';
import { useContext } from "react";

// Mock axios
jest.mock('axios');

// A dummy component to consume the context for testing
const DummyComponent = () => {
  const { user, login, logout, toggleWatchlist, darkMode, setDarkMode } = useContext(AppContext);
  return (
    <div>
      <span data-testid="user-status">{user ? user.email : 'Logged Out'}</span>
      <span data-testid="theme-status">{darkMode ? 'Dark' : 'Light'}</span>
      <button onClick={() => login('test@test.com', 'password123')}>Login</button>
      <button onClick={logout}>Logout</button>
      <button onClick={() => toggleWatchlist('bitcoin')}>Toggle Watchlist</button>
      <button onClick={() => setDarkMode(false)}>Light Mode</button>
    </div>
  );
};

describe('AppContext', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    window.alert = jest.fn(); // Mock window.alert
  });

  it('initializes with default values', () => {
    render(
      <AppProvider>
        <DummyComponent />
      </AppProvider>
    );
    expect(screen.getByTestId('user-status')).toHaveTextContent('Logged Out');
    expect(screen.getByTestId('theme-status')).toHaveTextContent('Dark');
  });

  it('successfully logs in a user and sets localStorage', async () => {
    const mockUser = { id: 1, email: 'test@test.com', status: 'Active', watch_list: [] };
    axios.get.mockResolvedValueOnce({ data: [mockUser] });

    render(<AppProvider><DummyComponent /></AppProvider>);
    fireEvent.click(screen.getByText('Login'));

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('test@test.com');
    });
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(mockUser);
  });

  it('blocks login if user status is not Active', async () => {
    const mockUser = { id: 1, email: 'test@test.com', status: 'Suspended' };
    axios.get.mockResolvedValueOnce({ data: [mockUser] });

    render(<AppProvider><DummyComponent /></AppProvider>);
    fireEvent.click(screen.getByText('Login'));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Login failed: Account status is Suspended');
      expect(screen.getByTestId('user-status')).toHaveTextContent('Logged Out');
    });
  });

  it('logs out user and clears localStorage', () => {
    localStorage.setItem('user', JSON.stringify({ id: 1, email: 'test@test.com' }));
    
    render(<AppProvider><DummyComponent /></AppProvider>);
    expect(screen.getByTestId('user-status')).toHaveTextContent('test@test.com');

    fireEvent.click(screen.getByText('Logout'));
    expect(screen.getByTestId('user-status')).toHaveTextContent('Logged Out');
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('toggles watchlist correctly', async () => {
    const mockUser = { id: 1, email: 'test@test.com', status: 'Active', watch_list: ['ethereum'] };
    localStorage.setItem('user', JSON.stringify(mockUser));
    
    // Setup mock return for patch
    axios.patch.mockResolvedValueOnce({ data: { ...mockUser, watch_list: ['ethereum', 'bitcoin'] } });

    render(<AppProvider><DummyComponent /></AppProvider>);
    
    fireEvent.click(screen.getByText('Toggle Watchlist'));

    await waitFor(() => {
      expect(axios.patch).toHaveBeenCalledWith('http://localhost:3001/users/1', {
        watch_list: ['ethereum', 'bitcoin']
      });
    });
  });
});