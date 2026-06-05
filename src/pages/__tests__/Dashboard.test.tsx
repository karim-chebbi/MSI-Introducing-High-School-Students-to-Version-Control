import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Dashboard } from '@/pages/Dashboard';
import { ListingStatus, FoodCategory } from '@/types/enums.types';

const mockListings = [
  {
    id: '1',
    title: 'My Bread',
    description: 'Test',
    category: FoodCategory.Bakery,
    pickupAddress: '123 St',
    status: ListingStatus.Available,
    donorId: 'test-uid',
    donorName: 'Test User',
    expiryDate: { toDate: () => new Date('2030-01-01'), seconds: 0, nanoseconds: 0 },
    createdAt: { toDate: () => new Date(), seconds: 0, nanoseconds: 0 },
    updatedAt: { toDate: () => new Date(), seconds: 0, nanoseconds: 0 },
  },
];

vi.mock('@/api/hooks/useUser', () => ({
  useMyListings: () => ({ data: mockListings, isLoading: false }),
  useMyClaimsQuery: () => ({ data: [], isLoading: false }),
}));

vi.mock('@/api/hooks/useListingMutations', () => ({
  useDeleteListing: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock('@/api/hooks/useClaims', () => ({
  useCancelClaim: () => ({ mutateAsync: vi.fn() }),
  useMarkCollected: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'test-uid', displayName: 'Test User', email: 'test@test.com' },
    loading: false,
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Dashboard', () => {
  it('renders dashboard heading', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('renders stats cards', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByText('Posted')).toBeInTheDocument();
    expect(screen.getByText('Claimed')).toBeInTheDocument();
    expect(screen.getByText('Collected')).toBeInTheDocument();
  });

  it('renders My Listings tab with listings', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByText('My Listings')).toBeInTheDocument();
    expect(screen.getByText('My Bread')).toBeInTheDocument();
  });

  it('renders My Claims tab', () => {
    renderWithProviders(<Dashboard />);
    expect(screen.getByText('My Claims')).toBeInTheDocument();
  });
});
