import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import Popup from '../Popup';

describe('Popup Component', () => {
  it('returns null and does not render when isOpen is false', () => {
    const { container } = render(<Popup isOpen={false} message="Test" onClose={() => {}} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders correctly when isOpen is true', () => {
    render(<Popup isOpen={true} message="Bitcoin is above 50000" onClose={() => {}} />);
    
    expect(screen.getByText('Price Alert')).toBeInTheDocument();
    expect(screen.getByText('Bitcoin is above 50000')).toBeInTheDocument();
  });

  it('calls onClose callback when the close button is clicked', () => {
    const mockOnClose = jest.fn();
    render(<Popup isOpen={true} message="Test Message" onClose={mockOnClose} />);
    
    const closeButton = screen.getByRole('button');
    fireEvent.click(closeButton);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});