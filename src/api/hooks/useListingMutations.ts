import { useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { createListing, updateListing, deleteListing } from '@/lib/firestore';
import { uploadListingImage } from '@/lib/storage';
import type { FoodCategory } from '@/types/enums.types';

interface CreateListingInput {
  title: string;
  description: string;
  category: FoodCategory;
  pickupAddress: string;
  expiryDate: Date;
  imageFile?: File;
  donorId: string;
  donorName: string;
}

interface UpdateListingInput {
  id: string;
  title?: string;
  description?: string;
  category?: FoodCategory;
  pickupAddress?: string;
  expiryDate?: Date;
  imageFile?: File;
  donorId: string;
}

export function useCreateListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateListingInput) => {
      let imageUrl: string | undefined;
      if (input.imageFile) {
        imageUrl = await uploadListingImage(input.donorId, input.imageFile);
      }
      return createListing({
        title: input.title,
        description: input.description,
        category: input.category,
        pickupAddress: input.pickupAddress,
        expiryDate: input.expiryDate,
        imageUrl,
        donorId: input.donorId,
        donorName: input.donorName,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
    },
  });
}

export function useUpdateListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: UpdateListingInput) => {
      let imageUrl: string | undefined;
      if (input.imageFile) {
        imageUrl = await uploadListingImage(input.donorId, input.imageFile);
      }
      const { id, imageFile: _imageFile, donorId: _donorId, ...rest } = input;
      void _imageFile; void _donorId;
      return updateListing(id, { ...rest, ...(imageUrl ? { imageUrl } : {}) });
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.detail(variables.id) });
    },
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteListing(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.listings.all });
    },
  });
}
