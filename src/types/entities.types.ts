import type { Timestamp } from 'firebase/firestore';
import type { ListingStatus, FoodCategory } from './enums.types';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  location?: string;
  createdAt: Timestamp;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  category: FoodCategory;
  imageUrl?: string;
  pickupAddress: string;
  expiryDate: Timestamp;
  status: ListingStatus;
  donorId: string;
  donorName: string;
  claimedBy?: string;
  claimedByName?: string;
  claimedAt?: Timestamp;
  collectedAt?: Timestamp;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CreateListingInput {
  title: string;
  description: string;
  category: FoodCategory;
  pickupAddress: string;
  expiryDate: Date;
  imageFile?: File;
}

export interface UpdateListingInput {
  title?: string;
  description?: string;
  category?: FoodCategory;
  pickupAddress?: string;
  expiryDate?: Date;
  imageFile?: File;
}

export interface ListingFilters {
  category?: FoodCategory;
  search?: string;
  status?: ListingStatus;
}
