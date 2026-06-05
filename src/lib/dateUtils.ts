import { format, formatDistanceToNow, isPast } from 'date-fns';
import type { Timestamp } from 'firebase/firestore';

export function formatTimestamp(timestamp: Timestamp | null | undefined): string {
  if (!timestamp) return '';
  return format(timestamp.toDate(), 'MMM d, yyyy');
}

export function formatRelative(timestamp: Timestamp | null | undefined): string {
  if (!timestamp) return '';
  return formatDistanceToNow(timestamp.toDate(), { addSuffix: true });
}

export function isExpired(expiryDate: Timestamp | null | undefined): boolean {
  if (!expiryDate) return false;
  return isPast(expiryDate.toDate());
}
