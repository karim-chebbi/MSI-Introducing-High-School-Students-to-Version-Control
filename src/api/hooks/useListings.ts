import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { getListings, getListingById } from '@/lib/firestore';
import type { ListingFilters } from '@/types/entities.types';

export function useListings(filters?: ListingFilters) {
  return useQuery({
    queryKey: queryKeys.listings.list(filters),
    queryFn: () => getListings(filters),
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: queryKeys.listings.detail(id),
    queryFn: () => getListingById(id),
    enabled: !!id,
  });
}
