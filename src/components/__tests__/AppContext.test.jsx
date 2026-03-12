import  { useContext } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AppContext, AppProvider } from '../../context/AppContext';
import axios from 'axios';


jest.mock('axios');


const DummyComponent = () => {
  const { user, login, logout, toggleWatchlist, darkMode, setDarkMode } = useContext(AppContext);
  return (
    <div>
      <span data-testid="user-status">{user ? user.email : 'Logged Out'}</span>
      <span data-testid="theme-status">{darkMode ? 'Dark' : 'Light'}</span>
      <button data-testid="login-btn" onClick={() => login('test@test.com', 'password123')}>Login</button>
      <button data-testid="logout-btn" onClick={logout}>Logout</button>
      <button data-testid="toggle-watchlist-btn" onClick={() => toggleWatchlist('bitcoin')}>Toggle Watchlist</button>
      <button data-testid="light-mode-btn" onClick={() => setDarkMode(false)}>Light Mode</button>
    </div>
  );
};

describe('AppContext', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    window.alert = jest.fn(); 
  });

  it('initializes with default values', () => {
    render(
      <AppProvider>
        <DummyComponent />
      </AppProvider>
    );
    expect(screen.getByTestId('user-status')).toHaveTextContent('Logged Out');
    expect(screen.getByTestId('theme-status')).toHaveTextContent('Dark');
   
    expect(screen.getByTestId('app-wrapper')).toHaveClass('dark');
  });

  it('successfully logs in a user and sets localStorage', async () => {
    const mockUser = { id: 1, email: 'test@test.com', status: 'Active', watch_list: [] };
    axios.get.mockResolvedValueOnce({ data: [mockUser] });

    render(<AppProvider><DummyComponent /></AppProvider>);
    
    fireEvent.click(screen.getByTestId('login-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('user-status')).toHaveTextContent('test@test.com');
    });
    expect(JSON.parse(localStorage.getItem('user'))).toEqual(mockUser);
  });

  it('blocks login if user status is not Active', async () => {
    const mockUser = { id: 1, email: 'test@test.com', status: 'Suspended' };
    axios.get.mockResolvedValueOnce({ data: [mockUser] });

    render(<AppProvider><DummyComponent /></AppProvider>);
    
    fireEvent.click(screen.getByTestId('login-btn'));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith('Login failed: Account status is Suspended');
      expect(screen.getByTestId('user-status')).toHaveTextContent('Logged Out');
    });
  });

  it('logs out user and clears localStorage', () => {
    localStorage.setItem('user', JSON.stringify({ id: 1, email: 'test@test.com' }));
    
    render(<AppProvider><DummyComponent /></AppProvider>);
    expect(screen.getByTestId('user-status')).toHaveTextContent('test@test.com');

    fireEvent.click(screen.getByTestId('logout-btn'));
    
    expect(screen.getByTestId('user-status')).toHaveTextContent('Logged Out');
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('toggles watchlist correctly', async () => {
    const mockUser = { id: 1, email: 'test@test.com', status: 'Active', watch_list: ['ethereum'] };
    localStorage.setItem('user', JSON.stringify(mockUser));
    
  
    axios.patch.mockResolvedValueOnce({ data: { ...mockUser, watch_list: ['ethereum', 'bitcoin'] } });

    render(<AppProvider><DummyComponent /></AppProvider>);
    
    fireEvent.click(screen.getByTestId('toggle-watchlist-btn'));

    await waitFor(() => {
      expect(axios.patch).toHaveBeenCalledWith('http://localhost:3001/users/1', {
        watch_list: ['ethereum', 'bitcoin']
      });
    });
  });

  it('toggles dark mode correctly', () => {
    render(<AppProvider><DummyComponent /></AppProvider>);
    
    expect(screen.getByTestId('app-wrapper')).toHaveClass('dark');
    expect(screen.getByTestId('theme-status')).toHaveTextContent('Dark');

    fireEvent.click(screen.getByTestId('light-mode-btn'));

    expect(screen.getByTestId('app-wrapper')).not.toHaveClass('dark');
    expect(screen.getByTestId('theme-status')).toHaveTextContent('Light');
  });
});