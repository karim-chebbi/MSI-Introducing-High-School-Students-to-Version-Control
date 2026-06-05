import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useListings } from '@/api/hooks/useListings';
import { useDebounce } from '@/hooks/useDebounce';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { FoodCategory } from '@/types/enums.types';
import { formatTimestamp, isExpired } from '@/lib/dateUtils';
import type { Listing } from '@/types/entities.types';
import { Link } from 'react-router-dom';

const categoryOptions = [
  { value: '', label: 'All Categories' },
  ...Object.values(FoodCategory).map((c) => ({
    value: c,
    label: c.charAt(0).toUpperCase() + c.slice(1),
  })),
];

function ListingCard({ listing }: { listing: Listing }) {
  const navigate = useNavigate();
  const expired = isExpired(listing.expiryDate);

  return (
    <Card onClick={() => navigate(`/listings/${listing.id}`)}>
      {listing.imageUrl ? (
        <img src={listing.imageUrl} alt={listing.title} className="w-full h-48 object-cover" />
      ) : (
        <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
          <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="blue">
            {listing.category.charAt(0).toUpperCase() + listing.category.slice(1)}
          </Badge>
          {expired && <Badge variant="red">Expired</Badge>}
        </div>
        <h3 className="font-semibold text-gray-900 truncate">{listing.title}</h3>
        <p className="text-sm text-gray-500 mt-1 truncate">{listing.pickupAddress}</p>
        <p className="text-sm text-gray-400 mt-1">
          Expires: {formatTimestamp(listing.expiryDate)}
        </p>
      </div>
    </Card>
  );
}

export function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const debouncedSearch = useDebounce(search);

  const { data: listings, isLoading } = useListings({
    search: debouncedSearch || undefined,
    category: (category as FoodCategory) || undefined,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          Rescue Surplus Food
        </h1>
        <p className="mt-2 text-lg text-gray-600">
          Browse available food near you and help reduce waste
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="flex-1">
          <Input
            placeholder="Search listings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="sm:w-48">
          <Select
            options={categoryOptions}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" />
        </div>
      ) : !listings?.length ? (
        <EmptyState
          title="No listings found"
          description="Be the first to share surplus food!"
          action={
            <Link to="/listings/new">
              <Button>Donate Food</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
