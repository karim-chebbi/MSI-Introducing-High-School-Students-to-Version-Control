import type { ListingFilters } from '@/types/entities.types';

export const queryKeys = {
  auth: {
    user: ['auth', 'user'] as const,
  },
  listings: {
    all: ['listings'] as const,
    list: (filters?: ListingFilters) => ['listings', 'list', filters] as const,
    detail: (id: string) => ['listings', 'detail', id] as const,
    user: (userId: string) => ['listings', 'user', userId] as const,
  },
  claims: {
    user: (userId: string) => ['claims', 'user', userId] as const,
  },
  users: {
    profile: (uid: string) => ['users', 'profile', uid] as const,
  },
};
