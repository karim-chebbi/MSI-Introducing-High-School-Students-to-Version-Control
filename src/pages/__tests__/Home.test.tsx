import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Home } from '@/pages/Home';
import { ListingStatus, FoodCategory } from '@/types/enums.types';

const mockListings = [
  {
    id: '1',
    title: 'Fresh Bread',
    description: 'Leftover bread from bakery',
    category: FoodCategory.Bakery,
    pickupAddress: '123 Main St',
    status: ListingStatus.Available,
    donorId: 'donor1',
    donorName: 'Baker',
    expiryDate: { toDate: () => new Date('2030-01-01'), seconds: 0, nanoseconds: 0 },
    createdAt: { toDate: () => new Date(), seconds: 0, nanoseconds: 0 },
    updatedAt: { toDate: () => new Date(), seconds: 0, nanoseconds: 0 },
  },
  {
    id: '2',
    title: 'Organic Vegetables',
    description: 'Fresh veggies',
    category: FoodCategory.Produce,
    pickupAddress: '456 Oak Ave',
    status: ListingStatus.Available,
    donorId: 'donor2',
    donorName: 'Farmer',
    expiryDate: { toDate: () => new Date('2030-01-01'), seconds: 0, nanoseconds: 0 },
    createdAt: { toDate: () => new Date(), seconds: 0, nanoseconds: 0 },
    updatedAt: { toDate: () => new Date(), seconds: 0, nanoseconds: 0 },
  },
];

vi.mock('@/api/hooks/useListings', () => ({
  useListings: vi.fn(() => ({
    data: mockListings,
    isLoading: false,
  })),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, loading: false }),
}));

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Home', () => {
  it('renders page heading', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('Rescue Surplus Food')).toBeInTheDocument();
  });

  it('renders listing cards', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('Fresh Bread')).toBeInTheDocument();
    expect(screen.getByText('Organic Vegetables')).toBeInTheDocument();
  });

  it('renders search input', () => {
    renderWithProviders(<Home />);
    expect(screen.getByPlaceholderText('Search listings...')).toBeInTheDocument();
  });

  it('renders category filter', () => {
    renderWithProviders(<Home />);
    expect(screen.getByText('All Categories')).toBeInTheDocument();
  });
});
