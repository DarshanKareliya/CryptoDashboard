import React from 'react';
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
    
    // Mock axios.get so the background setInterval doesn't crash looking for res.data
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
    expect(screen.getByRole('button', { name: /Create Alert/i })).toBeInTheDocument();
    expect(screen.getByText('Bitcoin (BTC)')).toBeInTheDocument(); 
  });

  it('creates an alert successfully', async () => {
    axios.patch.mockResolvedValueOnce({ data: {} });
    
    render(
      <AppContext.Provider value={{ user: { id: 1 } }}>
        <Alert coins={mockCoins} />
      </AppContext.Provider>
    );

    // Enter a target price
    const input = screen.getByPlaceholderText('Enter target price');
    fireEvent.change(input, { target: { value: '50000' } });

    // Click Create
    const createBtn = screen.getByRole('button', { name: /Create Alert/i });
    fireEvent.click(createBtn);

    // Use findByText to WAIT for React to re-render the UI with the new alert
    expect(await screen.findByText(/50000 EUR/i)).toBeInTheDocument();

    // Verify the patch request was made correctly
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
    // Return empty objects for both create and delete patch requests
    axios.patch.mockResolvedValue({ data: {} }); 
    
    render(
      <AppContext.Provider value={{ user: { id: 1 } }}>
        <Alert coins={mockCoins} />
      </AppContext.Provider>
    );

    // Create alert first
    fireEvent.change(screen.getByPlaceholderText('Enter target price'), { target: { value: '50000' } });
    fireEvent.click(screen.getByRole('button', { name: /Create Alert/i }));

    // Wait for it to appear
    expect(await screen.findByText(/50000 EUR/i)).toBeInTheDocument();

    // Click trash icon (which acts as delete)
    const deleteBtns = screen.getAllByRole('button');
    const deleteBtn = deleteBtns[deleteBtns.length - 1]; // Grab the trash button
    fireEvent.click(deleteBtn);

    // Wait for it to disappear
    await waitFor(() => {
      expect(screen.queryByText(/50000 EUR/i)).not.toBeInTheDocument();
    });
  });
});