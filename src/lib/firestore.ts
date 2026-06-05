import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  runTransaction,
  Timestamp as FBTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { UserProfile, Listing, ListingFilters } from '@/types/entities.types';
import { ListingStatus } from '@/types/enums.types';
import type { FoodCategory } from '@/types/enums.types';

// --- Users ---

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? ({ uid: snap.id, ...snap.data() } as UserProfile) : null;
}

export async function createUserProfile(profile: Omit<UserProfile, 'createdAt'>): Promise<void> {
  const { uid, ...data } = profile;
  await setDoc(doc(db, 'users', uid), { ...data, createdAt: serverTimestamp() });
}

export async function updateUserProfile(
  uid: string,
  data: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'location'>>
): Promise<void> {
  await updateDoc(doc(db, 'users', uid), data);
}

// --- Listings ---

export async function getListings(filters?: ListingFilters): Promise<Listing[]> {
  const snap = await getDocs(collection(db, 'listings'));

  let listings = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Listing);

  // Client-side filtering
  const status = filters?.status ?? ListingStatus.Available;
  listings = listings.filter((l) => l.status === status);

  if (filters?.category) {
    listings = listings.filter((l) => l.category === filters.category);
  }

  if (filters?.search) {
    const term = filters.search.toLowerCase();
    listings = listings.filter(
      (l) =>
        l.title.toLowerCase().includes(term) ||
        l.description.toLowerCase().includes(term)
    );
  }

  // Sort newest first
  listings.sort((a, b) => {
    const aTime = a.createdAt?.seconds ?? 0;
    const bTime = b.createdAt?.seconds ?? 0;
    return bTime - aTime;
  });

  return listings;
}

export async function getListingById(id: string): Promise<Listing | null> {
  const snap = await getDoc(doc(db, 'listings', id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as Listing) : null;
}

interface CreateListingData {
  title: string;
  description: string;
  category: FoodCategory;
  pickupAddress: string;
  expiryDate: Date;
  imageUrl?: string;
  donorId: string;
  donorName: string;
}

export async function createListing(input: CreateListingData): Promise<string> {
  const docRef = await addDoc(collection(db, 'listings'), {
    title: input.title,
    description: input.description,
    category: input.category,
    pickupAddress: input.pickupAddress,
    expiryDate: FBTimestamp.fromDate(input.expiryDate),
    imageUrl: input.imageUrl ?? null,
    donorId: input.donorId,
    donorName: input.donorName,
    status: ListingStatus.Available,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

interface UpdateListingData {
  title?: string;
  description?: string;
  category?: FoodCategory;
  pickupAddress?: string;
  expiryDate?: Date;
  imageUrl?: string;
}

export async function updateListing(id: string, input: UpdateListingData): Promise<void> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data: Record<string, any> = { updatedAt: serverTimestamp() };

  if (input.title !== undefined) data.title = input.title;
  if (input.description !== undefined) data.description = input.description;
  if (input.category !== undefined) data.category = input.category;
  if (input.pickupAddress !== undefined) data.pickupAddress = input.pickupAddress;
  if (input.expiryDate !== undefined) data.expiryDate = FBTimestamp.fromDate(input.expiryDate);
  if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;

  await updateDoc(doc(db, 'listings', id), data);
}

export async function deleteListing(id: string): Promise<void> {
  await deleteDoc(doc(db, 'listings', id));
}

// --- Claiming ---

export async function claimListing(listingId: string, userId: string, userName: string): Promise<void> {
  await runTransaction(db, async (transaction) => {
    const listingRef = doc(db, 'listings', listingId);
    const snap = await transaction.get(listingRef);

    if (!snap.exists()) throw new Error('Listing not found');

    const listing = snap.data();
    if (listing.status !== ListingStatus.Available) {
      throw new Error('Listing is no longer available');
    }
    if (listing.donorId === userId) {
      throw new Error('Cannot claim your own listing');
    }

    transaction.update(listingRef, {
      status: ListingStatus.Claimed,
      claimedBy: userId,
      claimedByName: userName,
      claimedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
}

export async function cancelClaim(listingId: string): Promise<void> {
  await updateDoc(doc(db, 'listings', listingId), {
    status: ListingStatus.Available,
    claimedBy: null,
    claimedByName: null,
    claimedAt: null,
    updatedAt: serverTimestamp(),
  });
}

export async function markCollected(listingId: string): Promise<void> {
  await updateDoc(doc(db, 'listings', listingId), {
    status: ListingStatus.Collected,
    collectedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

// --- User-specific queries ---

export async function getUserListings(userId: string): Promise<Listing[]> {
  const q = query(collection(db, 'listings'), where('donorId', '==', userId));
  const snap = await getDocs(q);
  const listings = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Listing);
  listings.sort((a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0));
  return listings;
}

export async function getUserClaims(userId: string): Promise<Listing[]> {
  const q = query(collection(db, 'listings'), where('claimedBy', '==', userId));
  const snap = await getDocs(q);
  const listings = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Listing);
  listings.sort((a, b) => (b.claimedAt?.seconds ?? 0) - (a.claimedAt?.seconds ?? 0));
  return listings;
}
