import { useParams, useNavigate, Link } from 'react-router-dom';
import { useListing } from '@/api/hooks/useListings';
import { useClaimListing, useCancelClaim, useMarkCollected } from '@/api/hooks/useClaims';
import { useDeleteListing } from '@/api/hooks/useListingMutations';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { ListingStatus } from '@/types/enums.types';
import { formatTimestamp, formatRelative, isExpired } from '@/lib/dateUtils';
import toast from 'react-hot-toast';
import { useState } from 'react';

const statusBadgeVariant = {
  [ListingStatus.Available]: 'green' as const,
  [ListingStatus.Claimed]: 'yellow' as const,
  [ListingStatus.Collected]: 'gray' as const,
};

export function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: listing, isLoading } = useListing(id!);
  const claimMutation = useClaimListing();
  const cancelClaimMutation = useCancelClaim();
  const markCollectedMutation = useMarkCollected();
  const deleteMutation = useDeleteListing();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Listing Not Found</h2>
        <p className="mt-2 text-gray-600">This listing may have been removed.</p>
        <Link to="/" className="mt-4 inline-block">
          <Button>Back to Browse</Button>
        </Link>
      </div>
    );
  }

  const isOwner = user?.uid === listing.donorId;
  const isClaimer = user?.uid === listing.claimedBy;
  const expired = isExpired(listing.expiryDate);

  const handleClaim = async () => {
    if (!user) return;
    try {
      await claimMutation.mutateAsync({
        listingId: listing.id,
        userId: user.uid,
        userName: user.displayName || user.email || 'Anonymous',
      });
      toast.success('Food claimed! Contact the donor to arrange pickup.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to claim');
    }
  };

  const handleCancelClaim = async () => {
    try {
      await cancelClaimMutation.mutateAsync(listing.id);
      toast.success('Claim cancelled');
    } catch {
      toast.error('Failed to cancel claim');
    }
  };

  const handleMarkCollected = async () => {
    try {
      await markCollectedMutation.mutateAsync(listing.id);
      toast.success('Marked as collected!');
    } catch {
      toast.error('Failed to mark as collected');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(listing.id);
      toast.success('Listing deleted');
      navigate('/');
    } catch {
      toast.error('Failed to delete listing');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {listing.imageUrl ? (
        <img src={listing.imageUrl} alt={listing.title} className="w-full h-64 sm:h-96 object-cover rounded-xl" />
      ) : (
        <div className="w-full h-64 sm:h-96 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
          <svg className="h-16 w-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}

      <div className="mt-6">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge variant={statusBadgeVariant[listing.status]}>
            {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
          </Badge>
          <Badge variant="blue">
            {listing.category.charAt(0).toUpperCase() + listing.category.slice(1)}
          </Badge>
          {expired && <Badge variant="red">Expired</Badge>}
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{listing.title}</h1>

        <p className="mt-4 text-gray-700 whitespace-pre-wrap">{listing.description}</p>

        <div className="mt-6 space-y-3 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{listing.pickupAddress}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Expires: {formatTimestamp(listing.expiryDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>Donated by {listing.donorName}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Posted {formatRelative(listing.createdAt)}</span>
          </div>
        </div>

        {/* Claim info if claimed */}
        {listing.status === ListingStatus.Claimed && listing.claimedByName && (isOwner || isClaimer) && (
          <div className="mt-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
            <p className="text-sm text-yellow-800">
              Claimed by <strong>{listing.claimedByName}</strong> {listing.claimedAt && formatRelative(listing.claimedAt)}
            </p>
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-8 flex flex-wrap gap-3">
          {/* Available listing - claim button */}
          {listing.status === ListingStatus.Available && user && !isOwner && (
            <Button onClick={handleClaim} loading={claimMutation.isPending}>
              Claim This Food
            </Button>
          )}

          {/* Not logged in */}
          {listing.status === ListingStatus.Available && !user && (
            <Link to="/login" state={{ from: { pathname: `/listings/${listing.id}` } }}>
              <Button>Sign in to Claim</Button>
            </Link>
          )}

          {/* Claimed - claimer actions */}
          {listing.status === ListingStatus.Claimed && isClaimer && (
            <>
              <Button onClick={handleMarkCollected} loading={markCollectedMutation.isPending}>
                Mark as Collected
              </Button>
              <Button variant="secondary" onClick={handleCancelClaim} loading={cancelClaimMutation.isPending}>
                Cancel Claim
              </Button>
            </>
          )}

          {/* Claimed - donor actions */}
          {listing.status === ListingStatus.Claimed && isOwner && (
            <Button onClick={handleMarkCollected} loading={markCollectedMutation.isPending}>
              Mark as Collected
            </Button>
          )}

          {/* Collected */}
          {listing.status === ListingStatus.Collected && (
            <Badge variant="green" className="text-base px-4 py-2">Collected</Badge>
          )}

          {/* Owner actions */}
          {isOwner && listing.status === ListingStatus.Available && (
            <>
              <Link to={`/listings/${listing.id}/edit`}>
                <Button variant="secondary">Edit</Button>
              </Link>
              <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
                Delete
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Delete confirmation modal */}
      <Modal open={showDeleteModal} onClose={() => setShowDeleteModal(false)} title="Delete Listing">
        <p className="text-sm text-gray-600 mb-4">
          Are you sure you want to delete this listing? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleteMutation.isPending}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
