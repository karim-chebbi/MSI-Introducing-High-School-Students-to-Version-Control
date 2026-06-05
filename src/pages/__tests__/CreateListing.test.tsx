import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CreateListing } from '@/pages/CreateListing';

const mockMutateAsync = vi.fn();
vi.mock('@/api/hooks/useListingMutations', () => ({
  useCreateListing: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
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
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('CreateListing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders create listing form', () => {
    renderWithProviders(<CreateListing />);

    expect(screen.getByText('Donate Surplus Food')).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/category/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/pickup address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/expiry date/i)).toBeInTheDocument();
  });

  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CreateListing />);

    await user.click(screen.getByRole('button', { name: /create listing/i }));

    expect(screen.getByText('Title is required')).toBeInTheDocument();
    expect(screen.getByText('Description is required')).toBeInTheDocument();
    expect(screen.getByText('Pickup address is required')).toBeInTheDocument();
    expect(mockMutateAsync).not.toHaveBeenCalled();
  });

  it('submits form with valid data', async () => {
    mockMutateAsync.mockResolvedValue('new-id');
    const user = userEvent.setup();

    renderWithProviders(<CreateListing />);

    await user.type(screen.getByLabelText(/title/i), 'Fresh Bread');
    await user.type(screen.getByLabelText(/description/i), 'Leftover bread');
    await user.type(screen.getByLabelText(/pickup address/i), '123 Main St');
    await user.type(screen.getByLabelText(/expiry date/i), '2030-12-31');
    await user.click(screen.getByRole('button', { name: /create listing/i }));

    expect(mockMutateAsync).toHaveBeenCalled();
  });
});
