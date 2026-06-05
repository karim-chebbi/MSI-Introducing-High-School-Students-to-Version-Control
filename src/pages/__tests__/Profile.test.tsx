import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Profile } from '@/pages/Profile';

const mockMutateAsync = vi.fn();

vi.mock('@/api/hooks/useUser', () => ({
  useUserProfile: () => ({
    data: {
      uid: 'test-uid',
      email: 'test@test.com',
      displayName: 'Test User',
      phone: '555-1234',
      location: 'London',
    },
    isLoading: false,
  }),
  useUpdateProfile: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
}));

vi.mock('@/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { uid: 'test-uid', email: 'test@test.com', displayName: 'Test User' },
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

describe('Profile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders profile form', () => {
    renderWithProviders(<Profile />);
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument();
  });

  it('pre-fills form with profile data', () => {
    renderWithProviders(<Profile />);
    expect(screen.getByLabelText(/display name/i)).toHaveValue('Test User');
    expect(screen.getByLabelText(/phone/i)).toHaveValue('555-1234');
    expect(screen.getByLabelText(/location/i)).toHaveValue('London');
  });

  it('email field is disabled', () => {
    renderWithProviders(<Profile />);
    expect(screen.getByLabelText(/email/i)).toBeDisabled();
  });

  it('calls update on submit', async () => {
    mockMutateAsync.mockResolvedValue(undefined);
    const user = userEvent.setup();

    renderWithProviders(<Profile />);

    await user.click(screen.getByRole('button', { name: /save changes/i }));

    expect(mockMutateAsync).toHaveBeenCalledWith({
      displayName: 'Test User',
      phone: '555-1234',
      location: 'London',
    });
  });
});
