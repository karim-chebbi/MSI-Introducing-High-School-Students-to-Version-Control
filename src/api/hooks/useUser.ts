import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { getUserListings, getUserClaims, getUserProfile, updateUserProfile } from '@/lib/firestore';
import { useAuth } from '@/contexts/AuthContext';

export function useMyListings() {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.listings.user(user?.uid ?? ''),
    queryFn: () => getUserListings(user!.uid),
    enabled: !!user,
  });
}

export function useMyClaimsQuery() {
  const { user } = useAuth();
  return useQuery({
    queryKey: queryKeys.claims.user(user?.uid ?? ''),
    queryFn: () => getUserClaims(user!.uid),
    enabled: !!user,
  });
}

export function useUserProfile(uid: string) {
  return useQuery({
    queryKey: queryKeys.users.profile(uid),
    queryFn: () => getUserProfile(uid),
    enabled: !!uid,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: (data: { displayName?: string; phone?: string; location?: string }) =>
      updateUserProfile(user!.uid, data),
    onSuccess: () => {
      if (user) {
        queryClient.invalidateQueries({ queryKey: queryKeys.users.profile(user.uid) });
      }
    },
  });
}
