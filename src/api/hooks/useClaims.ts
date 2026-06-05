import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { claimListing, cancelClaim, markCollected } from '@/lib/firestore';

interface ClaimInput {
  listingId: string;
  userId: string;
  userName: string;
}

export function useClaimListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ClaimInput) =>
      claimListing(input.listingId, input.userId, input.userName),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.detail(variables.listingId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.claims.user(variables.userId) });
    },
  });
}

export function useCancelClaim() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listingId: string) => cancelClaim(listingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
    },
  });
}

export function useMarkCollected() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listingId: string) => markCollected(listingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
    },
  });
}
