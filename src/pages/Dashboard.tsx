import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMyListings, useMyClaimsQuery } from '@/api/hooks/useUser';
import { useDeleteListing } from '@/api/hooks/useListingMutations';
import { useCancelClaim, useMarkCollected } from '@/api/hooks/useClaims';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListingStatus } from '@/types/enums.types';
import { formatTimestamp } from '@/lib/dateUtils';
import type { Listing } from '@/types/entities.types';
import toast from 'react-hot-toast';

const statusVariant = {
  [ListingStatus.Available]: 'green' as const,
  [ListingStatus.Claimed]: 'yellow' as const,
  [ListingStatus.Collected]: 'gray' as const,
};

export function Dashboard() {
  const [tab, setTab] = useState<'listings' | 'claims'>('listings');
  const { data: myListings, isLoading: loadingListings } = useMyListings();
  const { data: myClaims, isLoading: loadingClaims } = useMyClaimsQuery();
  const deleteMutation = useDeleteListing();
  const cancelClaimMutation = useCancelClaim();
  const markCollectedMutation = useMarkCollected();
  const navigate = useNavigate();

  const stats = {
    posted: myListings?.length ?? 0,
    claimed: myListings?.filter((l) => l.status === ListingStatus.Claimed).length ?? 0,
    collected: myListings?.filter((l) => l.status === ListingStatus.Collected).length ?? 0,
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Listing deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleCancelClaim = async (id: string) => {
    try {
      await cancelClaimMutation.mutateAsync(id);
      toast.success('Claim cancelled');
    } catch {
      toast.error('Failed to cancel claim');
    }
  };

  const handleMarkCollected = async (id: string) => {
    try {
      await markCollectedMutation.mutateAsync(id);
      toast.success('Marked as collected');
    } catch {
      toast.error('Failed to mark as collected');
    }
  };

  const renderListingCard = (listing: Listing, isClaimView = false) => (
    <Card key={listing.id} className="p-4">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant={statusVariant[listing.status]}>
              {listing.status.charAt(0).toUpperCase() + listing.status.slice(1)}
            </Badge>
          </div>
          <h3
            className="font-semibold text-gray-900 truncate cursor-pointer hover:text-primary-700"
            onClick={() => navigate(`/listings/${listing.id}`)}
          >
            {listing.title}
          </h3>
          <p className="text-sm text-gray-500 mt-1">{listing.pickupAddress}</p>
          <p className="text-sm text-gray-400 mt-1">Expires: {formatTimestamp(listing.expiryDate)}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {!isClaimView && listing.status === ListingStatus.Available && (
          <>
            <Button size="sm" variant="secondary" onClick={() => navigate(`/listings/${listing.id}/edit`)}>
              Edit
            </Button>
            <Button size="sm" variant="danger" onClick={() => handleDelete(listing.id)}>
              Delete
            </Button>
          </>
        )}
        {!isClaimView && listing.status === ListingStatus.Claimed && (
          <Button size="sm" onClick={() => handleMarkCollected(listing.id)}>
            Mark Collected
          </Button>
        )}
        {isClaimView && listing.status === ListingStatus.Claimed && (
          <>
            <Button size="sm" onClick={() => handleMarkCollected(listing.id)}>
              Mark Collected
            </Button>
            <Button size="sm" variant="secondary" onClick={() => handleCancelClaim(listing.id)}>
              Cancel Claim
            </Button>
          </>
        )}
      </div>
    </Card>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-2xl font-bold text-primary-600">{stats.posted}</p>
          <p className="text-sm text-gray-500">Posted</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-2xl font-bold text-yellow-600">{stats.claimed}</p>
          <p className="text-sm text-gray-500">Claimed</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
          <p className="text-2xl font-bold text-gray-600">{stats.collected}</p>
          <p className="text-sm text-gray-500">Collected</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === 'listings' ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          onClick={() => setTab('listings')}
        >
          My Listings
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === 'claims' ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
          onClick={() => setTab('claims')}
        >
          My Claims
        </button>
      </div>

      {/* Tab content */}
      {tab === 'listings' && (
        <>
          {loadingListings ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : !myListings?.length ? (
            <EmptyState
              title="No listings yet"
              description="Share your surplus food with the community"
              action={<Link to="/listings/new"><Button>Donate Food</Button></Link>}
            />
          ) : (
            <div className="space-y-4">
              {myListings.map((l) => renderListingCard(l))}
            </div>
          )}
        </>
      )}

      {tab === 'claims' && (
        <>
          {loadingClaims ? (
            <div className="flex justify-center py-12"><Spinner /></div>
          ) : !myClaims?.length ? (
            <EmptyState
              title="No claims yet"
              description="Browse listings and claim food you need"
              action={<Link to="/"><Button>Browse Listings</Button></Link>}
            />
          ) : (
            <div className="space-y-4">
              {myClaims.map((l) => renderListingCard(l, true))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
