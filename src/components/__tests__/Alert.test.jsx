
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Alert from '../Alert';
import { AppContext } from '../../context/AppContext';
import axios from 'axios';

jest.mock('axios');

const mockCoins = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'eth' }
];

describe('Alert Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.alert = jest.fn();
    
    axios.get.mockResolvedValue({ data: {} }); 
  });

  it('renders login prompt when user is not authenticated', () => {
    render(
      <AppContext.Provider value={{ user: null }}>
        <Alert coins={mockCoins} />
      </AppContext.Provider>
    );

    expect(screen.getByText('Login to create and manage alerts.')).toBeInTheDocument();
  });

  it('renders alert creation form when user is authenticated', () => {
    render(
      <AppContext.Provider value={{ user: { id: 1 } }}>
        <Alert coins={mockCoins} />
      </AppContext.Provider>
    );
    
    expect(screen.getByTestId('create-alert-btn')).toBeInTheDocument();
    expect(screen.getByTestId('alert-coin-select')).toBeInTheDocument();
    expect(screen.getByTestId('alert-currency-select')).toBeInTheDocument();
    expect(screen.getByTestId('alert-price-input')).toBeInTheDocument();
    expect(screen.getByTestId('alert-condition-select')).toBeInTheDocument();
  });

  it('creates an alert successfully', async () => {
    axios.patch.mockResolvedValueOnce({ data: {} });
    
    render(
      <AppContext.Provider value={{ user: { id: 1 } }}>
        <Alert coins={mockCoins} />
      </AppContext.Provider>
    );

   
    fireEvent.change(screen.getByTestId('alert-coin-select'), { target: { value: 'bitcoin' } });

   
    fireEvent.change(screen.getByTestId('alert-price-input'), { target: { value: '50000' } });

  
    fireEvent.change(screen.getByTestId('alert-condition-select'), { target: { value: 'above' } });

  
    fireEvent.click(screen.getByTestId('create-alert-btn'));


    expect(await screen.findByTestId('alert-item-bitcoin')).toBeInTheDocument();
    expect(screen.getByTestId('alert-item-bitcoin')).toHaveTextContent(/50000 EUR/i);

    expect(axios.patch).toHaveBeenCalledWith('http://localhost:3001/users/1', expect.objectContaining({
      alerts: expect.arrayContaining([
        expect.objectContaining({
          coinId: 'bitcoin',
          targetPrice: 50000,
          condition: 'above'
        })
      ])
    }));
  });

  it('deletes an alert successfully', async () => {
    axios.patch.mockResolvedValue({ data: {} }); 
    
    render(
      <AppContext.Provider value={{ user: { id: 1 } }}>
        <Alert coins={mockCoins} />
      </AppContext.Provider>
    );

  
    fireEvent.change(screen.getByTestId('alert-price-input'), { target: { value: '50000' } });
    fireEvent.click(screen.getByTestId('create-alert-btn'));

   
    const alertItem = await screen.findByTestId('alert-item-bitcoin');
    expect(alertItem).toBeInTheDocument();


    const deleteBtn = alertItem.querySelector('button');
    fireEvent.click(deleteBtn);

  
    await waitFor(() => {
      expect(screen.queryByTestId('alert-item-bitcoin')).not.toBeInTheDocument();
    });
  });
});